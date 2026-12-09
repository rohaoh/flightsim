/* ===== 공항 확장: 유도로 · 계류장 · 게이트 · 탑승교 · 사다리차 · 터그 푸시백 ===== */
var STN={train:[],fuel:[],cater:[],gpu:[],fire:[],depot:[],rd:[],maint:[]};
var OBS=[],PK=[];
function obsAdd(x,z,hx,hz){OBS.push({x,z,hx,hz})}
function obsScan(){if(window._os)return;window._os=1;const b=new THREE.Box3();let n=0;
 for(const o of S.children){if(!o.isMesh||!o.geometry)continue;const t=o.geometry.type;if(t!=='BoxGeometry'&&t!=='CylinderGeometry')continue;if(o.material&&o.material.transparent&&o.material.opacity<.5)continue;b.setFromObject(o);const h=b.max.y-b.min.y,dx=b.max.x-b.min.x,dz=b.max.z-b.min.z;
  if(!(h>=5&&dx>=3&&dz>=3&&dx<1000&&dz<1000))continue;if(t==='CylinderGeometry'&&(dx<8||h<6))continue;
  const cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2;let dup=0;for(const q of OBS)if(Math.abs(q.x-cx)<2&&Math.abs(q.z-cz)<2&&Math.abs(q.hx-dx/2)<3&&Math.abs(q.hz-dz/2)<3){dup=1;break}
  if(!dup){OBS.push({x:cx,z:cz,hx:dx/2,hz:dz/2});n++}}}
function obsIn(x,z,m){for(const o of OBS)if(Math.abs(x-o.x)<o.hx+m&&Math.abs(z-o.z)<o.hz+m)return true;return false}
function pkOk(x,z,m,r){if(obsIn(x,z,m))return false;for(const q of PK)if(Math.hypot(q[0]-x,q[1]-z)<r)return false;PK.push([x,z]);return true}
const GS=[],PVR=[],XF=new V3(),XL=new V3(),XA=new V3(),XB=new V3(),ED=new THREE.Euler(),QD=new QT(),NG=12.96,TUGH=NG+7.3,PR=30;let pbT=0,tugV=new V3(),tugP=new V3(),tugOK=0;
function pvAt(x,z){for(const r of PVR)if(x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3])return 1;return 0}
const TUGO=new THREE.Group();let BM=null,RT2=null;const BR_R=[-15,-46.9],BR_C=[-5.6,-12.5],BR_YR=5.1,BR_YD=3.35;
{const mk=(w,h,d,m,x,y,z)=>{const o=mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);o.castShadow=o.receiveShadow=true;return o},bmC=c=>new THREE.MeshBasicMaterial({color:c}),YL=bmC(0xfacc15),
 SL=mat(0x3a3f45),AP=mat(0x5a626b),
 FM=new THREE.MeshStandardMaterial({color:0x3a3f45,roughness:.9,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
 LM=new THREE.MeshBasicMaterial({color:0xfacc15,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),
 lb=(t,c)=>{const cv=document.createElement('canvas');cv.width=128;cv.height=48;const g=cv.getContext('2d');g.fillStyle='rgba(8,15,22,.85)';g.fillRect(0,0,128,48);g.strokeStyle=c;g.lineWidth=3;g.strokeRect(2,2,124,44);g.fillStyle=c;g.font='bold 28px sans-serif';g.textAlign='center';g.fillText(t,64,34);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));sp.scale.set(15,5.6,1);return sp},
 RT=(()=>{const c=document.createElement('canvas');c.width=256;c.height=1024;const g=c.getContext('2d');g.scale(2,2);g.fillStyle='#2d3238';g.fillRect(0,0,128,512);g.fillStyle='#e5e7eb';g.fillRect(4,0,3,512);g.fillRect(121,0,3,512);for(let y=40;y<470;y+=26)g.fillRect(62,y,4,14);for(let i=0;i<6;i++){g.fillRect(12+i*17,10,6,40);g.fillRect(12+i*17,462,6,40)}return new THREE.MeshStandardMaterial({map:(t=>{t.anisotropy=MAXA;return t})(new THREE.CanvasTexture(c)),roughness:.7,color:0x8c8c8c,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})})(),
 geo=a=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));const n=[];for(let i=0;i<a.length/3;i++)n.push(0,1,0);g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));return g};
const TPL={ALPHA:['incheon',14],BRAVO:['H',16],CHARLIE:['bar',10],DELTA:['bar',8],ECHO:['H',12]};
 RW.forEach(r=>{const[t,n]=TPL[r.id]||['bar',8],gap=t=='bar'?0:190,h=t=='bar'?n:n>>1;let z=[];for(let k=0;k<n;k++)z.push(-270+(k-(n-1)/2)*95+(gap?(k>=h?gap/2:-gap/2):0));r.tp=t;r.gz=z;r.TL=Math.round(z[n-1]-z[0]+115);r.seg=[[-270,r.TL]];r.dc=-270;r.dl=r.TL;
  if(t=='incheon'){const g1=[-1085,-990,-895,-800,-515,-420,-325,-230],gc=[-30,65,160,255,350,445];const g2=[895,990,1085,1180,1465,1560,1655,1750];r.g1=g1;r.gc=gc;r.g2=g2;r.gz=z=g1.concat(gc,g2);r.TL=Math.round(z[13]-z[0]+115);r.seg=[[(g1[0]+g1[7])/2,g1[7]-g1[0]+115],[1322,g1[7]-g1[0]+115]];r.cs=[(gc[0]+gc[5])/2,gc[5]-gc[0]+115];r.hz=[-1020,1680];r.dc=-1020;r.dl=r.seg[0][1]}});
 RW.forEach((rw,idx)=>{
  const ts=rw.ts,el=rw.el,X=u=>rw.x+ts*u,Z=z=>rw.z+z,FV=[],YV=[],
  rect=(u0,u1,z0,z1,m,h,y)=>{const o=mesh(new THREE.BoxGeometry(u1-u0,h,z1-z0),m,X((u0+u1)/2),el+y,Z((z0+z1)/2));o.receiveShadow=true;S.add(o)},
  pv=(u0,u1,z0,z1)=>{const a=X(u0),b=X(u1);PVR.push([Math.min(a,b),Math.max(a,b),Z(z0),Z(z1)])},
  slab=(u0,u1,z0,z1,m)=>{rect(u0,u1,z0,z1,m||SL,.14,.07);pv(u0,u1,z0,z1)},
  lt=(u0,u1,z0,z1)=>{if(z1-z0>u1-u0){for(let z=z0;z<=z1;z+=36)for(const u of[u0,u1])GLP.push(X(u),el+1,Z(z),.25,.45,1,9)}else for(let u=u0;u<=u1;u+=36)for(const z of[z0,z1])GLP.push(X(u),el+1,Z(z),.25,.45,1,9)},
  // 모서리 둥근 필렛: (uc,zc)=직각 모서리, du/dz=포장 바깥쪽 방향
  fil=(uc,zc,du,dz,r)=>{r=r||18;const Ou=uc+du*r,Oz=zc+dz*r,pt=[];for(let i=0;i<=10;i++){const t=i/10*Math.PI/2;pt.push([Ou-du*r*Math.sin(t),Oz-dz*r*Math.cos(t)])}
   for(let i=0;i<10;i++)for(const q of[[uc,zc],pt[i],pt[i+1]])FV.push(X(q[0]),el+.145,Z(q[1]))},
  // 노란 유도선 리본
  rib=pts=>{for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*.4,nz=dx/l*.4,q=[[a[0]+nx,a[1]+nz],[a[0]-nx,a[1]-nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz]];for(const k of[0,1,2,1,3,2])YV.push(X(q[k][0]),el+.17,Z(q[k][1]))}},
  ar=(cu,cz,r,a0,a1)=>{const o=[];for(let i=0;i<=14;i++){const a=(a0+(a1-a0)*i/14)*Math.PI/180;o.push([cu+r*Math.cos(a),cz+r*Math.sin(a)])}return o};
  const GZ=rw.gz,TL=rw.TL,CZ=-270,Z0=GZ[0]-90,Z1=GZ[GZ.length-1]+65;
  // 활주로 2
  rw.ex.forEach(([eu,L],k)=>{const pg=new THREE.PlaneGeometry(60,L);pg.rotateX(-Math.PI/2);const o=mesh(pg,RTf(ts),X(eu),el+.08,Z(0));o.receiveShadow=true;S.add(o);pv(eu-30,eu+30,-L/2,L/2);
   for(let z=-L/2;z<=L/2;z+=60)for(const u of[eu-30,eu+30])GLP.push(X(u),el+1.4,Z(z),1,.95,.7,15);
   if(k){slab(eu-60,eu-36,-1772,1772);lt(eu-60,eu-36,-1772,1772);rib([[eu-48,-1772],[eu-48,1772]]);
    for(const z of[-1760,1760]){slab(560,eu-36,z-12,z+12);rib([[560,z],[eu-48,z]])}
    for(const z of[-L*.4,-L*.15,L*.15,L*.4]){slab(eu-36,eu-30,z-12,z+12);rib([[eu-48,z],[eu-30,z]])}}});
  ARW.filter(a=>a.p===rw).forEach(a=>{const pg=new THREE.PlaneGeometry(a.w,a.len);pg.rotateX(-Math.PI/2);const o=mesh(pg,RTf(1),a.x,el+.08,a.z);o.rotation.y=a.h;o.receiveShadow=true;S.add(o);
   for(let t=-a.len/2;t<=a.len/2;t+=60)for(const sd of[-1,1]){const f=sd*(a.w/2+2);GLP.push(a.x+a.sh*t+a.ch*f,el+1.4,a.z+a.ch*t-a.sh*f,1,.95,.7,15)}
   const t=a.tx,th=Math.atan2(t.sh,t.ch),tg=new THREE.PlaneGeometry(t.w,t.len),yg=new THREE.PlaneGeometry(.8,t.len);tg.rotateX(-Math.PI/2);yg.rotateX(-Math.PI/2);
   const to=mesh(tg,FM,t.x,el+.07,t.z),yo=mesh(yg,LM,t.x,el+.1,t.z);to.rotation.y=yo.rotation.y=th;to.receiveShadow=true;S.add(to,yo);
   for(let q=0;q<=t.len;q+=36)for(const sd of[-1,1])GLP.push(t.hx+t.sh*q+t.ch*sd*12,el+1,t.hz+t.ch*q-t.sh*sd*12,.25,.45,1,9);
   for(let q=0;q<t.len+12;q+=24)PVR.push([t.hx+t.sh*q-16,t.hx+t.sh*q+16,t.hz+t.ch*q-16,t.hz+t.ch*q+16])});
  if(rw.id=='ALPHA'){const uc=600,U=d=>uc+ts*d,Cx=rw.x+ts*uc,W=d=>Cx+d,mn=(a,b)=>[Math.min(U(a),U(b)),Math.max(U(a),U(b))],
   tx=(d0,d1,z0,z1)=>{const[a,b]=mn(d0,d1);slab(a,b,z0,z1);lt(a,b,z0,z1)},
   pa=(d0,d1,z0,z1)=>{const[a,b]=mn(d0,d1);rect(a,b,z0,z1,AP,.12,.06);pv(a,b,z0,z1)},
   rc=(d0,d1,z0,z1,m,h,y)=>{const[a,b]=mn(d0,d1);rect(a,b,z0,z1,m,h,y)},
   gm=mat(0xcfd6dd),rf=mat(0x6b7480),pm=mat(0x9aa5b1),gl=new THREE.MeshStandardMaterial({color:0x8fc3dc,metalness:.5,roughness:.12,transparent:true,opacity:.55,depthWrite:false}),
   bx=(w,h,dd,m,d,z,y)=>{const o=mk(w,h,dd,m,W(d),el+(y==null?h/2:y),Z(z));S.add(o);return o},bxr=(w,h,dd,m,d,z,th)=>{const o=bx(w,h,dd,m,d,z);o.rotation.y=th;return o};
   const hold=(u,z0,s)=>{for(const o of[0,-1.2*s])rib([[u+o,z0-11.5],[u+o,z0+11.5]]);for(const o of[3.6*s,4.8*s])for(let a=z0-11.5;a<z0+11;a+=2.4)rib([[u+o,a],[u+o,a+1.2]]);for(let k=-3;k<=3;k++)GLP.push(X(u+1.2*s),el+.5,Z(z0+k*3.6),1,.12,.08,11)};
   pa(-490,490,-560,560);pa(-430,430,560,1760);pa(-430,430,-1760,-560);
   for(const sd of[-1,1]){tx(sd*490-12,sd*490+12,-2050,2050);rib([[U(sd*490),-2050],[U(sd*490),2050]]);rib([[U(sd*150),-540],[U(sd*150),540]]);
    for(const sg of[-1,1]){tx(sd*300-12,sd*300+12,sg>0?560:-1760,sg>0?1760:-560)}
    for(const z of[-1650,-1000,-350,350,1000,1650]){const dE=sd>0?570:577.5,a=sd>0?502:-dE-2,b=sd>0?dE+2:-502;tx(a,b,z-12,z+12);rib([[U(sd*530),z],[U(sd*(dE+2)),z]]);
     for(const e of[1,-1]){const o=[];for(let i=0;i<=14;i++){const an=(-90*e+((sd>0?-180*e:0)+90*e)*i/14)*Math.PI/180;o.push([U(sd*530+40*Math.cos(an)),z+40*e+40*Math.sin(an)])}rib(o);
      fil(U(sd*502),z+12*e,ts*sd,e);fil(U(sd*dE),z+12*e,-ts*sd,e)}
     hold(U(sd*545),z,ts*sd)}}
   // 바둑판 유도로망: 남북 4줄(±150,±300,±490) × 동서 6줄. 교차점마다 둥근 모서리 + 노란 유도선
   {const EW=[-1650,-1000,-575,575,1000,1650];
    for(const sd of[-1,1]){for(const zr of[[-1760,-560],[560,1760]]){tx(sd*150-12,sd*150+12,zr[0],zr[1]);rib([[U(sd*150),zr[0]],[U(sd*150),zr[1]]]);rib([[U(sd*300),zr[0]],[U(sd*300),zr[1]]])}
     rib([[U(sd*150),540],[U(sd*150),560]]);rib([[U(sd*150),-560],[U(sd*150),-540]])}
    for(const z of EW){tx(-490,490,z-12,z+12);rib([[U(-490),z],[U(490),z]]);
     for(const sd of[-1,1]){for(const e of[1,-1])fil(U(sd*478),z+12*e,-ts*sd,e);
      for(const xc of[150,300])for(const a of[-1,1])for(const e of[1,-1])fil(U(sd*xc+12*a),z+12*e,ts*a,e)}}}
   const mkGate=(d,zc,tf,nm)=>{const nx=W(d),gx=nx-tf*NG,gz=Z(zc),br=makeBridge(gx,el,gz,-tf*Math.PI/2),gr=makeGarage(gx,el,gz,-tf*Math.PI/2);S.add(br,gr);
    rib([[U(d-tf*58),zc],[U(d),zc]]);rc(d-.7,d+.7,zc-7,zc+7,YL,.04,.17);
    {const sU=ts*tf,Cc=U(d-tf*58);for(const e of[1,-1])rib(sU>0?ar(Cc,zc+40*e,40,180,e>0?270:90):ar(Cc,zc+40*e,40,0,e>0?-90:90))}
    const l=lb(nm,'#22d3ee');l.position.set(W(d+tf*35),el+23,gz);S.add(l);
    const bm=new THREE.Mesh(new THREE.CylinderGeometry(6,6,40,20,1,true),new THREE.MeshBasicMaterial({color:0x22d3ee,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}));bm.position.set(nx,el+20,gz);S.add(bm);
    const g={x:gx,z:gz,r:13,i:idx,n:nm,ts:tf,el,yaw:-tf*Math.PI/2,br,door:gr.u,dr:0,cur:0,ox:nx-tf*388,oz:rw.z,cu:388-NG,zl:zc,sz:zc<0?-1:1,pbL:388-NG-290-PR+PR*Math.PI/2+14};GA.push(g);GS.push(g)};
   const ZS=[-285,-190,-95,0,95,190,285];let n=0;
   for(const[d,tf]of[[-248,-1],[-52,1],[52,-1],[248,1]])for(const z of ZS)mkGate(d,z,tf,rw.sn[0]+(++n));
   bx(40,16,660,gm,0,0);bx(40.6,6,660.6,gl,0,0,9);bx(44,.8,664,rf,0,0,16.4);boxSkin(W(0),el,Z(0),40,16,660,0);
   for(const sg of[-1,1]){boxSkin(W(sg*355),el,Z(0),150,20,500,0);bx(150,20,500,gm,sg*355,0);bx(152,.8,504,rf,sg*355,0,20.4);
    for(let i=0;i<9;i++){const a=(-58+i*14.5)*Math.PI/180;boxSkin(W(sg*(130+265*Math.cos(a))),el,Z(265*Math.sin(a)),70,20,82,-sg*a);bxr(70,20,82,gm,sg*(130+265*Math.cos(a)),265*Math.sin(a),-sg*a);bxr(72,.8,84,rf,sg*(130+265*Math.cos(a)),265*Math.sin(a),-sg*a).position.y=el+20.4}
    for(const s2 of[-1,1])bxr(30,16,128,gm,sg*237,s2*360,Math.atan2(-sg*125,s2*30));
    const l=lb(sg<0?'T1':'T2','#facc15');l.scale.set(40,15,1);l.position.set(W(sg*355),el+34,Z(0));S.add(l)}
   {const l=lb('CONCOURSE','#facc15');l.scale.set(60,15,1);l.position.set(W(0),el+28,Z(-345));S.add(l)}
   for(const d of[-262,-36,36,262]){bx(10,5,14,gl,d,47,2.5);bx(12,.6,16,rf,d,47,5.3);bx(8,.4,10,mat(0x1b2026),d,47,.2);const l=lb('셔틀 ▼','#38bdf8');l.scale.set(12,4.5,1);l.position.set(W(d),el+9,Z(47));S.add(l)}
   const hm=mat(0xc3c9d0),dm=mat(0x2a3441),fw=mat(0xe8ecef),fr=mat(0xc81e1e);
   for(const sg of[-1,1])for(let k=0;k<10;k++){const z=sg*(640+k*100);if([575,1000,1650].some(q=>Math.abs(Math.abs(z)-q)<56))continue;for(const d of[-365,-245,245,365]){bx(70,9,80,hm,d,z);bx(71,1.4,81,dm,d,z,9.6)}
    if(k%2==0)for(const d of[-185,185]){bx(24,8,40,fw,d,z);bx(25,1.2,41,fr,d,z,8.4)}
    if(k%3==1)for(const d of[-430,430])bx(40,13,90,hm,d,z-45)}
   {const ms=[];for(const sd of[-1,1]){for(let z=-427.5;z<=427.5;z+=95)ms.push([sd*100,z],[sd*200,z]);/* 게이트 사이(유도선 위 아님) */for(const sg of[-1,1])for(let z=700;z<=1700;z+=100)if(z!=1000)ms.push([sd*365,sg*z],[sd*200,sg*z])}
    for(const[d,z]of ms)addMast(W(d),el,Z(z),W(d*.8),Z(z),0)}
   S.add(new THREE.Mesh(geo(FV),FM),new THREE.Mesh(geo(YV),LM));
   return}
  // 평행 유도로
  {const TZ=rw.tz||1700,TY=rw.tz||1400;slab(98,122,-TZ,TZ);lt(98,122,-TZ,TZ);rib([[110,-TZ],[110,TZ]]);
  slab(548,572,-TY,TY);lt(548,572,-TY,TY);rib([[560,-TY],[560,TY]])}
  // 활주로 정지선(홀딩 포지션): 실선 2줄(항공기 쪽) + 점선 2줄(활주로 쪽) + 적색 정지등
  const hold=(u,z0,s)=>{for(const o of[0,-1.2*s])rib([[u+o,z0-11.5],[u+o,z0+11.5]]);for(const o of[3.6*s,4.8*s])for(let a=z0-11.5;a<z0+11;a+=2.4)rib([[u+o,a],[u+o,a+1.2]]);for(let k=-3;k<=3;k++)GLP.push(X(u+1.2*s),el+.5,Z(z0+k*3.6),1,.12,.08,11)};
  // 활주로1 ↔ 유도로: 곡선 진출 유도선 + 둥근 모서리
  for(const z of[-1650,-1000,-350,350,1000,1650]){slab(28,100,z-12,z+12);rib([[22,z],[70,z]]);
   for(const d of[1,-1])rib(ar(70,z+40*d,40,-90*d,0));
   fil(30,z+12,1,1);fil(30,z-12,1,-1);fil(98,z+12,-1,1);fil(98,z-12,-1,-1);hold(54,z,-1)}
  // 활주로2 ↔ 유도로
  for(const z of[-1300,-650,650,1300]){slab(570,620,z-12,z+12);rib([[620,z],[590,z]]);
   for(const d of[1,-1])rib(ar(590,z+30*d,30,-90*d,-180*d));
   fil(572,z+12,1,1);fil(572,z-12,1,-1);fil(617.5,z+12,-1,1);fil(617.5,z-12,-1,-1);hold(596,z,1)}
  // 계류장 + 순환 유도로
  rect(140,427,Z0,Z1,AP,.12,.06);pv(140,427,Z0,Z1);
  slab(110,560,Z0-22,Z0+2);slab(110,560,Z1+18,Z1+42);slab(278,302,Z0-22,rw.g1?rw.g1[7]+40:Z1+42);
  for(const zc of[Z0-10,Z1+30]){rib([[140,zc],[530,zc]]);
   for(const d of[1,-1]){rib(ar(140,zc+30*d,30,-90*d,-180*d));rib(ar(530,zc+30*d,30,-90*d,0))}
   fil(122,zc+12,1,1);fil(122,zc-12,1,-1);fil(548,zc+12,-1,1);fil(548,zc-12,-1,-1)}
  fil(278,Z0+2,-1,1);fil(302,Z0+2,1,1);fil(278,Z1+18,-1,-1);fil(302,Z1+18,1,-1);
  rib([[290,Z0+20],[290,rw.g1?rw.g1[7]+30:Z1]]);
  if(rw.g2){slab(278,302,rw.cs[0]+rw.cs[1]/2+22,Z1+42);rib([[290,rw.cs[0]+rw.cs[1]/2+30],[290,Z1+30]])}
  for(const e of[1,-1]){rib(ar(290+30*e,Z0+20,30,e>0?180:0,e>0?270:-90));rib(ar(290+30*e,Z1,30,e>0?180:0,90))}
  // 터미널
  for(const[SC,SL]of rw.seg)S.add(mk(46,1.2,SL,mat(0x94a3b8),X(443),el+18.8,Z(SC)));
  {const lm=mat(0xcfd6dd),gl2=new THREE.MeshStandardMaterial({color:0x8fc3dc,metalness:.5,roughness:.12,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide});
   if(rw.tp=='H')boxSkin(X(516),el,Z(CZ),48,18,TL,0);if(rw.tp=='H')S.add(mk(48,18,TL,lm,X(516),el+9,Z(CZ)),mk(50,.8,TL+4,mat(0x6b7480),X(516),el+18.4,Z(CZ)),mk(30,9,40,lm,X(479),el+11,Z(CZ)));
   if(rw.tp=='incheon')for(const s0 of rw.seg){const DD=rw.hz[rw.seg.indexOf(s0)],first=s0===rw.seg[0];S.add(mk(72,24,300,lm,X(504),el+12,Z(DD)));
    {const sg=first?1:-1;for(let i=0;i<9;i++){const a=(-70+i*17.5)*Math.PI/180,cu=504+80*Math.sin(a),zz=DD-sg*110-sg*80*Math.cos(a),th=Math.atan2(ts*Math.cos(a),sg*Math.sin(a)),o=mk(30,25,28,lm,X(cu),el+12.5,Z(zz));o.rotation.y=th;S.add(o);const r2=mk(32,.8,30,mat(0x6b7480),X(cu),el+25.4,Z(zz));r2.rotation.y=th;S.add(r2)}}
    if(first){const Lm=rw.hz[1]-rw.hz[0],pm=mat(0x9aa5b1),pc=mat(0x7b838b);S.add(mk(7,1.6,Lm,pm,X(490),el+7,Z((rw.hz[0]+rw.hz[1])/2)),mk(190,1.6,6,pm,X(395),el+4,Z(rw.cs[0])));for(let q=0;q<=Lm;q+=60)S.add(mk(2,7,2,pc,X(490),el+3.5,Z(rw.hz[0]+q)))}const ar2=new THREE.CylinderGeometry(36,36,300,28,1,false,Math.PI/2,Math.PI);ar2.rotateX(Math.PI/2);const hh=mesh(ar2,gl2,X(504),el+24,Z(DD));hh.scale.y=.5;S.add(hh);
    for(const sg of[-1,1]){const hz=s0[0]+sg*(s0[1]/2+20);S.add(mk(141,17,40,lm,X(395.5),el+8.5,Z(hz)),mk(143,.8,42,mat(0x6b7480),X(395.5),el+17.4,Z(hz)),mk(141.4,6,40.4,gl2,X(395.5),el+9,Z(hz)))}}}
  // 게이트 8개: 앞바퀴(노즈 기어)가 정지선(u=388)에 서도록 기체 중심은 정지선 12.96m 뒤
  const cu=388-NG;
  const G1=rw.g1?rw.g1.concat(rw.g2):GZ;for(let k=0;k<G1.length;k++){const zc=G1[k],gx=X(cu),gz=Z(zc),sz=zc<-270?-1:1,
   br=makeBridge(gx,el,gz,-ts*Math.PI/2),gr=makeGarage(gx,el,gz,-ts*Math.PI/2);S.add(br,gr);
   rib([[330,zc],[388,zc]]);for(const d of[1,-1])rib(ar(330,zc+40*d,40,180,d>0?270:90));
   rect(387.3,388.7,zc-7,zc+7,YL,.04,.17);
   const l=lb(rw.sn[0]+(k<8?k+1:k+13),'#22d3ee');l.position.set(X(423),el+23,gz);S.add(l);
   const bm=new THREE.Mesh(new THREE.CylinderGeometry(6,6,40,20,1,true),new THREE.MeshBasicMaterial({color:0x22d3ee,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}));bm.position.set(X(388),el+20,gz);S.add(bm);
   const g={x:gx,z:gz,r:13,i:idx,n:rw.sn[0]+(k<8?k+1:k+13),ts,el,yaw:-ts*Math.PI/2,br,door:gr.u,dr:0,cur:0,ox:rw.x,oz:rw.z,cu,zl:zc,sz,pbL:cu-290-PR+PR*Math.PI/2+14};GA.push(g);GS.push(g)}
  if(rw.gc){const lm=mat(0xcfd6dd),gl3=new THREE.MeshStandardMaterial({color:0x8fc3dc,metalness:.5,roughness:.12,transparent:true,opacity:.55,depthWrite:false}),zc0=rw.cs[0],L0=rw.cs[1],zs=rw.gc[0]-60;
   slab(121,145,zs,Z1+42);slab(421,445,zs,Z1+42);rib([[133,zs+20],[133,Z1]]);rib([[433,zs+20],[433,Z1]]);
   S.add(mk(40,16,L0,lm,X(283),el+8,Z(zc0)),mk(40.6,6,L0+.6,gl3,X(283),el+9,Z(zc0)),mk(44,.8,L0+4,mat(0x6b7480),X(283),el+16.4,Z(zc0)));
   for(const sd of[0,1]){const t2=sd?-ts:ts,su=sd?335:231,ox=rw.x+ts*(sd?723:su-388),X2=u=>ox+t2*u;
    rw.gc.forEach((zc,k)=>{const gx=X2(cu),gz=Z(zc),br=makeBridge(gx,el,gz,-t2*Math.PI/2),gr=makeGarage(gx,el,gz,-t2*Math.PI/2),nm=rw.sn[0]+(8+sd*6+k+1),cA=sd?su+58:su-58;S.add(br,gr);
     rib([[su,zc],[cA,zc]]);for(const d of[1,-1])rib(sd?ar(cA,zc+40*d,40,0,d>0?-90:90):ar(cA,zc+40*d,40,180,d>0?270:90));
     rect(su-.7,su+.7,zc-7,zc+7,YL,.04,.17);
     const l=lb(nm,'#22d3ee');l.position.set(X(283),el+22,gz);S.add(l);
     const bm=new THREE.Mesh(new THREE.CylinderGeometry(6,6,40,20,1,true),new THREE.MeshBasicMaterial({color:0x22d3ee,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}));bm.position.set(X2(388),el+20,gz);S.add(bm);
     const g={x:gx,z:gz,r:13,i:idx,n:nm,ts:t2,el,yaw:-t2*Math.PI/2,br,door:gr.u,dr:0,cur:0,ox,oz:rw.z,cu,zl:zc,sz:1,pbL:cu-290-PR+PR*Math.PI/2+14};GA.push(g);GS.push(g)})}}

  // 계류장 대형 투광등 마스트(게이트 쪽 위주) + 터미널 내부 조명
  {window.APLM=window.APLM||[];const pts=[];for(let k=-1;k<GZ.length;k++){const z=(k<0?GZ[0]-95:GZ[k])+47.5;pts.push([405,z],[315,z]);if(k%2==0)pts.push([230,z])}for(const z of[Z0,Z1])pts.push([405,z],[315,z]);
   const n=pts.length,pm2=new THREE.InstancedMesh(new THREE.CylinderGeometry(.5,.8,30,8),mat(0x7b838b),n),hm=new THREE.InstancedMesh(new THREE.BoxGeometry(7,1.2,2.2),new THREE.MeshBasicMaterial({color:0xfff1c8}),n),gm=new THREE.InstancedMesh(new THREE.CircleGeometry(50,32),new THREE.MeshBasicMaterial({map:POOLTEX(),color:0xffe6a8,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),n),D=new THREE.Object3D();
   gm.material.userData.k=.62;hm.material.userData.k=1;APLM.push(gm.material);
   pts.forEach((q,i)=>{const x=X(q[0]),z=Z(q[1]);D.rotation.set(0,0,0);D.position.set(x,el+15,z);D.updateMatrix();pm2.setMatrixAt(i,D.matrix);
    D.rotation.set(0,-ts*Math.PI/2,0);D.position.set(x,el+30.4,z);D.updateMatrix();hm.setMatrixAt(i,D.matrix);
    D.rotation.set(-Math.PI/2,0,0);D.position.set(x,el+.5,z);D.updateMatrix();gm.setMatrixAt(i,D.matrix)});
   [pm2,hm].forEach(m=>{m.frustumCulled=false;S.add(m)});pts.forEach(q=>{const mx=X(q[0]),mz=Z(q[1]),ax=X(q[0]+(360-q[0])*.4);window.MAST.push([mx,el+29,mz,ax,el,mz]);GLP.push(mx,el+30,mz,1,.92,.72,24)});
   const core=new THREE.MeshBasicMaterial({color:0x243038});core.userData.col=1;APLM.push(core);
   const glass=new THREE.MeshStandardMaterial({color:0x8fc4e4,metalness:.75,roughness:.06,transparent:true,opacity:.3,depthWrite:false}),frm=mat(0x2d3640);
   for(const[SC,SL]of rw.seg){boxSkin(X(443),el,Z(SC),36,17.6,SL,0);S.add(mk(33,16.6,SL-6,core,X(443),el+8.9,Z(SC)),mk(36,17.6,SL,glass,X(443),el+9.4,Z(SC)),mk(36.6,.6,SL,frm,X(443),el+.3,Z(SC)));
   for(const sd of[-1,1]){const fx=X(443+sd*18.2);for(const yy of[.8,6.5,12.2,18.2])S.add(mk(.5,.5,SL,frm,fx,el+yy,Z(SC)));
    const NM=Math.round(SL/12.2),mm=new THREE.InstancedMesh(new THREE.BoxGeometry(.5,17.6,.7),frm,NM);for(let i=0;i<NM;i++){D.rotation.set(0,0,0);D.position.set(fx,el+9.4,Z(SC-SL/2+i*12.2));D.updateMatrix();mm.setMatrixAt(i,D.matrix)}mm.frustumCulled=false;S.add(mm)}}}
  // 추가 연료 구역 3개 (계류장 서쪽 빈 공간)
  for(const fzz of rw.g1?[Z0+130,Z0+330,Z0+530]:[Z0+130,(Z0+Z1)/2-30,Z1-90]){const fu=205,fx=X(fu),fzp=Z(fzz);
   rect(fu-16,fu+16,fzz-16,fzz+16,mat(0x6a4a20),.06,.1);
   const bcn=new THREE.Mesh(new THREE.CylinderGeometry(6,6,45,20,1,true),new THREE.MeshBasicMaterial({color:0xfb923c,transparent:true,opacity:.24,side:THREE.DoubleSide,depthWrite:false}));bcn.position.set(fx,el+22,fzp);S.add(bcn);
   const cv=document.createElement('canvas');cv.width=256;cv.height=64;const g2=cv.getContext('2d');g2.fillStyle='rgba(8,15,22,.8)';g2.fillRect(0,0,256,64);g2.strokeStyle='#fb923c';g2.lineWidth=4;g2.strokeRect(2,2,252,60);g2.fillStyle='#fb923c';g2.font='bold 26px sans-serif';g2.textAlign='center';g2.fillText('연료 구역',128,42);
   const lbs=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));lbs.scale.set(44,11,1);lbs.position.set(fx,el+53,fzp);S.add(lbs);
   const tk=mesh(new THREE.CylinderGeometry(1.6,1.6,7,12),mat(0xf1f5f9),fx+9,el+2.9,fzp);tk.rotation.x=Math.PI/2;S.add(tk,mesh(new THREE.BoxGeometry(3,2.4,3),mat(0xef4444),fx+9,el+1.7,fzp+5.5));
   [6,26,46].forEach(y=>GLP.push(fx,el+y,fzp,.98,.57,.24,36));FZ.push({x:fx,z:fzp,r:17,i:idx})}
  S.add(new THREE.Mesh(geo(FV),FM),new THREE.Mesh(geo(YV),LM));
 });
 // 터그 트럭 (앞=-z, 예인봉이 앞쪽)
 {const wm=mat(0x111827),yw=mat(0xf59e0b),dk=mat(0x374151),gl=mat(0x0b1220),wh=(x,z)=>{const w=mesh(new THREE.CylinderGeometry(.55,.55,.5,24).rotateZ(Math.PI/2),wm,x,.55,z);return w};
  TUGO.add(mk(3.2,.7,6.6,dk,0,.8,0),mk(3,1,4.4,yw,0,1.6,.6),mk(2.6,1.3,2.3,mat(0xfbbf24),0,2.75,1.5),mk(2.5,.75,.08,gl,0,2.95,.35),mk(.06,.75,1.7,gl,1.31,2.95,1.5),mk(.06,.75,1.7,gl,-1.31,2.95,1.5),
   mk(3.3,.4,.15,mat(0x111827),0,.95,-3.35),mk(.9,.15,.1,bmC(0xffffff),-1,1.4,-2.7),mk(.9,.15,.1,bmC(0xffffff),1,1.4,-2.7),
   mk(.4,.4,4.4,dk,0,.7,-5.4),mk(1,.4,1,mat(0xef4444),0,.7,-7.2),mesh(new THREE.CylinderGeometry(.25,.3,.35,10),bmC(0xff9500),0,3.55,1.9),wh(1.7,-2.2),wh(-1.7,-2.2),wh(1.7,2.2),wh(-1.7,2.2));
  TUGO.visible=false;S.add(TUGO)}
}

/* ===== 공항 디테일: 터미널 지붕·간판·진입 캐노피·도로, 풍향계 ===== */
window.APSG=window.APSG||[];window.APSOCK=window.APSOCK||[];
try{
 const sockTex=(()=>{const c=document.createElement('canvas');c.width=8;c.height=64;const g=c.getContext('2d');for(let i=0;i<8;i++){g.fillStyle=i%2?'#f5f5f5':'#ff6a1a';g.fillRect(0,i*8,8,8)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
 const sockM=new THREE.MeshStandardMaterial({map:sockTex,roughness:.9,side:THREE.DoubleSide}),mastM=mat(0xeceff1),
  frm=mat(0x2d3640),white=mat(0xe8ecef),roofM=mat(0xb9c0c7),roadM=mat(0x303338,{roughness:.95}),curbM=mat(0x9aa1a8),
  hallM=new THREE.MeshStandardMaterial({color:0xbfdcec,metalness:.5,roughness:.1,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide}),
  D=new THREE.Object3D();
 RW.forEach((rw,idx)=>{
  const ts=rw.ts,el=rw.el,X=u=>rw.x+ts*u,Z=z=>rw.z+z,box=(w,h,d,m,u,y,z)=>{const o=mesh(new THREE.BoxGeometry(w,h,d),m,X(u),el+y,Z(z));o.castShadow=o.receiveShadow=true;S.add(o);return o};
  const DL=rw.dl,DC=rw.dc;if(rw.id=='ALPHA')return;
  // 풍향계 (활주로 바깥쪽, 접근 구역 근처)
  {const g=new THREE.Group();g.position.set(X(-48),el+9,Z(900));
   const sk=new THREE.CylinderGeometry(.35,1,5,12,1,true);sk.rotateZ(-Math.PI/2);sk.translate(2.5,0,0);const sm=mesh(sk,sockM);sm.rotation.z=-.1;g.add(sm);
   S.add(g,mesh(new THREE.CylinderGeometry(.12,.2,9,6),mastM,X(-48),el+4.5,Z(900)));APSOCK.push({g,ph:Math.random()*6})}
  // 지붕 가장자리 마감 + 지붕 설비
  box(.9,2.2,DL,white,420.2,19.9,DC);box(.9,2.2,DL,white,465.8,19.9,DC);
  {const n=34,im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),roofM,n);let k=0;
   while(k<n){const z=DC+(srng()-.5)*(DL-40);if(Math.abs(z-DC)<85)continue;const sx=3+srng()*5,sy=1.2+srng()*1.8,sz=3+srng()*6;D.rotation.set(0,0,0);D.position.set(X(443+(srng()-.5)*26),el+19.4+sy/2,Z(z));D.scale.set(sx,sy,sz);D.updateMatrix();im.setMatrixAt(k++,D.matrix)}
   im.frustumCulled=false;S.add(im)}
  // 중앙 홀: 유리 아치 지붕 + 늑골
  {const ar=new THREE.CylinderGeometry(20,20,150,24,1,false,Math.PI/2,Math.PI);ar.rotateX(Math.PI/2);const h=mesh(ar,hallM,X(443),el+19.4,Z(DC));h.scale.y=.4;S.add(h);
   const tor=new THREE.TorusGeometry(20,.25,6,24,Math.PI);for(let i=0;i<=12;i++){const r=mesh(tor,frm,X(443),el+19.4,Z(DC-75+i*12.5));r.scale.y=.4;S.add(r)}
   box(40,.6,150,frm,443,19.5,DC)}
  // 터미널 간판 (밤에는 발광)
  {const cv=document.createElement('canvas');cv.width=1024;cv.height=96;const g=cv.getContext('2d');g.fillStyle='#0b3b66';g.fillRect(0,0,1024,96);g.fillStyle='#e8f4ff';g.font='bold 62px Arial,Helvetica,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(rw.sn+'  AIRPORT',512,52);
   const tx=new THREE.CanvasTexture(cv);tx.anisotropy=MAXA;const sm=new THREE.MeshStandardMaterial({map:tx,emissiveMap:tx,emissive:0xffffff,emissiveIntensity:.05,roughness:.6});APSG.push(sm);
   const pl=mesh(new THREE.PlaneGeometry(110,10.3),sm,X(419.6),el+24.6,Z(DC));pl.rotation.y=-ts*Math.PI/2;S.add(pl);box(.8,10.7,110.4,frm,420.5,24.6,DC)}
  // 육측 출발층 캐노피 + 기둥 + 진입도로 + 연석 + 차량
  box(18,.7,140,white,475,8,DC);
  for(let i=0;i<9;i++){const c=mesh(new THREE.CylinderGeometry(.4,.4,8,8),frm,X(483.5),el+4,Z(DC-64+i*16));c.castShadow=true;S.add(c)}
  {const RL=rw.tp=='bar'?Math.round(DL*.36):.01;box(26,.12,RL,roadM,496,.06,DC);box(1,.3,RL,curbM,483,.15,DC);box(1,.3,RL,curbM,509,.15,DC)}
  {const n=26,im=new THREE.InstancedMesh(new THREE.BoxGeometry(1.9,1.4,4.4),mat(0xffffff),n),col=new THREE.Color(),pal=[0xf1f5f9,0x1f2937,0x9ca3af,0xb91c1c,0x1d4ed8,0xfacc15,0x374151];
   for(let i=0;i<n;i++){D.rotation.set(0,srng()<.5?0:Math.PI,0);D.position.set(X(i%2?499:503),el+.8,Z(DC-130+srng()*260));D.scale.set(1,1,1);D.updateMatrix();im.setMatrixAt(i,D.matrix);col.setHex(pal[(srng()*pal.length)|0]);im.setColorAt(i,col)}
   im.frustumCulled=false;S.add(im)}
 });
}catch(e){console.error('airportDetail',e)}

/* ===== 랜드사이드: 활주로 건너편 대형 주차장 + 공항철도 순환선(지하 터널) ===== */
try{window.TRN=window.TRN||[];
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=MAXA;return t},
 stall=tex(64,128,g=>{g.fillStyle='#50565f';g.fillRect(0,0,64,128);g.strokeStyle='#f1f5f9';g.lineWidth=2;for(let x=1;x<=64;x+=16){g.beginPath();g.moveTo(x,4);g.lineTo(x,56);g.moveTo(x,72);g.lineTo(x,124);g.stroke()}}),
 gar=tex(128,128,g=>{g.fillStyle='#aeb7c0';g.fillRect(0,0,128,128);for(let i=0;i<4;i++){g.fillStyle='#2b3138';g.fillRect(4,i*32+8,120,18);g.fillStyle='#d6dce2';g.fillRect(0,i*32+26,128,6)}}),
 tag=(t,c,w,h)=>{const cv=document.createElement('canvas');cv.width=512;cv.height=128;const g=cv.getContext('2d');g.fillStyle='rgba(8,15,22,.88)';g.fillRect(0,0,512,128);g.strokeStyle=c;g.lineWidth=8;g.strokeRect(4,4,504,120);g.fillStyle=c;g.font='bold 62px sans-serif';g.textAlign='center';g.fillText(t,256,86);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));sp.scale.set(w,h,1);return sp},
 pal=[0xf1f5f9,0x1f2937,0x9ca3af,0xb91c1c,0x1d4ed8,0xfacc15,0x374151,0x15803d];
RW.forEach(rw=>{if(rw.tp=='incheon'&&rw.id!='ALPHA'){const q=rw.ts,X0=u=>rw.x+q*u,l1=tag('일반동 TERMINAL','#e8f4ff',80,20),l2=tag('탑승동 CONCOURSE','#facc15',80,20);l1.position.set(X0(504),rw.el+50,rw.z+rw.dc);l2.position.set(X0(283),rw.el+28,rw.z+rw.cs[0]);S.add(l1,l2)}
 if(rw.id=='ALPHA')return;
 const ts=rw.ts,el=rw.el,X=u=>rw.x+ts*u,Z=z=>rw.z+z,CZ=-270,big=rw.tp!='bar',TL=rw.TL,U0=700,UW=150,PL=Math.round(Math.min(900,Math.max(216,TL*(big?1.1:.9)))/18)*18,D=new THREE.Object3D();
 {const pg=new THREE.PlaneGeometry(UW,PL);pg.rotateX(-Math.PI/2);const tm=stall.clone();tm.needsUpdate=true;tm.repeat.set(UW/12,PL/18);
  const lot=mesh(pg,new THREE.MeshStandardMaterial({map:tm,roughness:.92,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),X(U0+UW/2),el+.1,Z(CZ));lot.receiveShadow=true;S.add(lot);
  const rows=PL/18,im=new THREE.InstancedMesh(new THREE.BoxGeometry(1.9,1.4,4.4),mat(0xffffff),rows*100),col=new THREE.Color(),gz=big?[CZ-120,CZ+120]:[];let n=0;
  for(let r=0;r<rows;r++)for(const o of[4.2,13.8])for(let j=0;j<50;j++){if(srng()>.72)continue;const u=U0+1.5+j*3,z=CZ-PL/2+r*18+o;if(big&&u<790&&gz.some(g=>Math.abs(z-g)<85))continue;D.position.set(X(u),el+.8,Z(z));D.rotation.set(0,0,0);D.scale.set(1,1,1);D.updateMatrix();im.setMatrixAt(n,D.matrix);col.setHex(pal[(srng()*pal.length)|0]);im.setColorAt(n,col);n++}
  im.count=n;im.frustumCulled=false;S.add(im);
  gz.forEach((g,i)=>{const m=mesh(new THREE.BoxGeometry(80,30,150),new THREE.MeshStandardMaterial({map:gar,roughness:.85}),X(U0+42),el+15,Z(g));m.castShadow=m.receiveShadow=true;S.add(m);const t=tag('P'+(i+1),'#facc15',50,12.5);t.position.set(X(U0+42),el+40,Z(g));S.add(t)});
  const t=tag('주차장 PARKING','#38bdf8',100,25);t.position.set(X(U0+UW/2),el+(big?60:38),Z(CZ));S.add(t)}
 // 공항철도 순환선: 터미널역 → 유도로·활주로 2 아래 터널 → 주차장역 → 다시 순환
 const RZ=rw.tp=='H'?CZ+TL/2+45:rw.tp=='incheon'?rw.dc+210:CZ,R=10,A0=520,A1=1900,Ls=A1-A0,Lc=Math.PI*R,Lt=2*Ls+2*Lc;
 const pos=s=>{s=((s%Lt)+Lt)%Lt;if(s<Ls)return[A0+s,RZ-R];if(s<Ls+Lc){const a=(s-Ls)/R;return[A1+R*Math.sin(a),RZ-R*Math.cos(a)]}if(s<2*Ls+Lc)return[A1-(s-Ls-Lc),RZ+R];const a=(s-2*Ls-Lc)/R;return[A0-R*Math.sin(a),RZ+R*Math.cos(a)]},
  sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x),dep=u=>sm((u-535)/16)*(1-sm((u-690)/16));
 {const rv=[];for(let s=0;s<Lt;s+=3){const a=pos(s),b=pos(s+3);if(dep(a[0])>.02||dep(b[0])>.02)continue;const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*2.2,nz=dx/l*2.2,q=[[a[0]+nx,a[1]+nz],[a[0]-nx,a[1]-nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz]];for(const k of[0,1,2,1,3,2])rv.push(X(q[k][0]),el+.16,Z(q[k][1]))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(rv,3));g.computeVertexNormals();S.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x2a2f36,roughness:.9,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})))}
 const conc=mat(0xd6dce2),dk=mat(0x1b2026);
 for(const [u,nm] of[[528,'공항철도 터미널역'],[722,'P1 주차장역'],[1010,'P2 장기주차장역'],[1410,'P3 장기주차장역'],[1810,'P4 장기주차장역']]){const pf=mesh(new THREE.BoxGeometry(30,.9,8),conc,X(u),el+.45,Z(RZ));pf.receiveShadow=true;S.add(pf,mesh(new THREE.BoxGeometry(30,.5,14),conc,X(u),el+6,Z(RZ)));for(const du of[-13,13])S.add(mesh(new THREE.BoxGeometry(.5,6,.5),dk,X(u+du),el+3,Z(RZ+5)),mesh(new THREE.BoxGeometry(.5,6,.5),dk,X(u+du),el+3,Z(RZ-5)));const t=tag(nm,'#38bdf8',50,12.5);t.position.set(X(u),el+16,Z(RZ));S.add(t)}
 for(const u of[546,699])for(const sg of[-1,1])S.add(mesh(new THREE.BoxGeometry(4,5,7),dk,X(u),el+2.5,Z(RZ+sg*R)));
 const bodyM=mat(0xe8edf2,{metalness:.3,roughness:.4}),stM=mat(0x0b6fb4),glM=mat(0x10202e);
 for(const ph of[0,Lt/2]){const cars=[];for(let i=0;i<4;i++){const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(3.3,3.4,14.4),bodyM,0,2.2,0),mesh(new THREE.BoxGeometry(3.36,.9,14.5),stM,0,1.5,0),mesh(new THREE.BoxGeometry(3.38,1,14.5),glM,0,2.9,0));g.frustumCulled=false;S.add(g);cars.push(g)}
  TRN.push(t=>cars.forEach((g,i)=>{const s=ph+t*16-i*15.5,a=pos(s),b=pos(s+4);g.position.set(X(a[0]),el+.2-7*dep(a[0]),Z(a[1]));g.rotation.y=Math.atan2(ts*(b[0]-a[0]),b[1]-a[1])}))}
});

 // ===== 대형 장기주차장 단지 (공항철도로 이동) + ALPHA 전용 철도/주차장 =====
 window.LOTG=window.LOTG||[];
 {const carG=new THREE.BoxGeometry(1.9,1.4,4.4),carM=mat(0xffffff),poleG=new THREE.CylinderGeometry(.4,.6,14,8),headG=new THREE.BoxGeometry(4,.6,1.6),poleM=mat(0x7b838b),headM=new THREE.MeshBasicMaterial({color:0xfff1c8}),DD=new THREE.Object3D(),cc=new THREE.Color();
  const mkLots=(G,rw,specs)=>{const LG=new THREE.Group();G.add(LG);let cx=0,cn=0;
   for(const[pc,qc,pe,qe,lab]of specs){
    const pg=new THREE.PlaneGeometry(pe,qe);pg.rotateX(-Math.PI/2);const tm=stall.clone();tm.needsUpdate=true;tm.repeat.set(pe/12,qe/18);
    const lot=mesh(pg,new THREE.MeshStandardMaterial({map:tm,roughness:.92,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),pc,.1,qc);lot.receiveShadow=true;LG.add(lot);
    const rows=Math.floor(qe/18),pn=Math.floor(pe/3)-1,im=new THREE.InstancedMesh(carG,carM,rows*2*pn);let n=0;
    for(let r=0;r<rows;r++)for(const o of[4.2,13.8])for(let j=0;j<pn;j++){if(srng()>.62)continue;DD.position.set(pc-pe/2+3+j*3,.8,qc-qe/2+r*18+o);DD.rotation.set(0,0,0);DD.scale.set(1,1,1);DD.updateMatrix();im.setMatrixAt(n,DD.matrix);cc.setHex(pal[(srng()*pal.length)|0]);im.setColorAt(n,cc);n++}
    im.count=n;im.frustumCulled=false;LG.add(im);
    const pts=[];for(let p=pc-pe/2+40;p<=pc+pe/2-20;p+=110)for(let q=qc-qe/2+45;q<=qc+qe/2-20;q+=110)pts.push([p,q]);
    const pm=new THREE.InstancedMesh(poleG,poleM,pts.length),hm=new THREE.InstancedMesh(headG,headM,pts.length);
    pts.forEach((t,i)=>{DD.position.set(t[0],7,t[1]);DD.updateMatrix();pm.setMatrixAt(i,DD.matrix);DD.position.set(t[0],14.2,t[1]);DD.updateMatrix();hm.setMatrixAt(i,DD.matrix)});pm.frustumCulled=hm.frustumCulled=false;LG.add(pm,hm);
    const t=tag(lab,'#facc15',90,22);t.position.set(pc,36,qc);LG.add(t);cx+=pc;cn++;
    LG.userData.pts=(LG.userData.pts||[]).concat(pts)}
   G.updateMatrixWorld(true);const c=G.localToWorld(new V3(cx/cn,0,0));LG.userData.c=c;
   for(const t of LG.userData.pts){const w=G.localToWorld(new V3(t[0],13,t[1])),g2=G.localToWorld(new V3(t[0],0,t[1]));window.MAST.push([w.x,w.y,w.z,g2.x,g2.y,g2.z]);GLP.push(w.x,w.y+1,w.z,1,.92,.72,20)}
   LOTG.push(LG)};
  // 비-ALPHA: 철도 연장선 양옆에 대형 주차장 3개소 × 2면
  RW.forEach(rw=>{if(rw.id=='ALPHA')return;const ts=rw.ts,RZ=rw.tp=='H'?-270+rw.TL/2+45:rw.tp=='incheon'?rw.dc+210:-270,G=new THREE.Group();G.position.set(rw.x,rw.el,rw.z+RZ);G.rotation.y=ts>0?0:Math.PI;S.add(G);
   const sp=[];[[1010,'P2 장기주차장'],[1410,'P3 장기주차장'],[1810,'P4 장기주차장']].forEach(([p,l],i)=>{for(const sg of[-1,1])sp.push([p,sg*(28+225),340,450,l+(sg>0?' A':' B')])});mkLots(G,rw,sp)});
  // ALPHA: 터미널 북쪽 끝에서 지하 → 지상 철도, 장기주차장 3개소 × 2면
  {const rw=RW[0],G=new THREE.Group();G.position.set(rw.x+rw.ts*600,rw.el,rw.z);G.rotation.y=-Math.PI/2;S.add(G);
   const R=10,A0=350,A1=3060,Ls=A1-A0,Lc=Math.PI*R,Lt=2*Ls+2*Lc,sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x),dep=p=>sm((p-368)/20)*(1-sm((p-2140)/20)),
    pos=q=>{q=((q%Lt)+Lt)%Lt;if(q<Ls)return[A0+q,-R];if(q<Ls+Lc){const a=(q-Ls)/R;return[A1+R*Math.sin(a),-R*Math.cos(a)]}if(q<2*Ls+Lc)return[A1-(q-Ls-Lc),R];const a=(q-2*Ls-Lc)/R;return[A0-R*Math.sin(a),R*Math.cos(a)]};
   {const rv=[];for(let q=0;q<Lt;q+=3){const a=pos(q),b=pos(q+3);if(dep(a[0])>.02||dep(b[0])>.02)continue;const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*2.2,nz=dx/l*2.2,Q=[[a[0]+nx,a[1]+nz],[a[0]-nx,a[1]-nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz]];for(const k of[0,1,2,1,3,2])rv.push(Q[k][0],.16,Q[k][1])}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(rv,3));g.computeVertexNormals();G.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x2a2f36,roughness:.9,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})))}
   const conc=mat(0xd6dce2),dk=mat(0x1b2026);
   for(const[p,nm]of[[352,'공항철도 터미널역'],[2350,'P1 장기주차장역'],[2680,'P2 장기주차장역'],[3010,'P3 장기주차장역']]){G.add(mesh(new THREE.BoxGeometry(30,.9,8),conc,p,.45,0),mesh(new THREE.BoxGeometry(30,.5,14),conc,p,6,0));for(const du of[-13,13])G.add(mesh(new THREE.BoxGeometry(.5,6,.5),dk,p+du,3,5),mesh(new THREE.BoxGeometry(.5,6,.5),dk,p+du,3,-5));const t=tag(nm,'#38bdf8',50,12.5);t.position.set(p,16,0);G.add(t)}
   const bodyM=mat(0xe8edf2,{metalness:.3,roughness:.4}),stM=mat(0x0b6fb4),glM=mat(0x10202e);
   for(const ph of[0,Lt/2]){const cars=[];for(let i=0;i<4;i++){const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(3.3,3.4,14.4),bodyM,0,2.2,0),mesh(new THREE.BoxGeometry(3.36,.9,14.5),stM,0,1.5,0),mesh(new THREE.BoxGeometry(3.38,1,14.5),glM,0,2.9,0));g.frustumCulled=false;G.add(g);cars.push(g)}
    TRN.push(t=>cars.forEach((g,i)=>{const q=ph+t*16-i*15.5,a=pos(q),b=pos(q+4);g.position.set(a[0],.2-7*dep(a[0]),a[1]);g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1])}))}
   const sp=[];[[2350,'P1 장기주차장'],[2680,'P2 장기주차장'],[3010,'P3 장기주차장']].forEach(([p,l])=>{for(const sg of[-1,1])sp.push([p,sg*(28+225),320,450,l+(sg>0?' A':' B')])});mkLots(G,rw,sp)}
 }
}catch(e){console.error('landside',e)}
/* ===== 공항 확장: 격납고 단지 · 화물창고 · 소방서 · 연료 저장소 · 울타리 · 계류장 지상 차량 ===== */
try{
 const hx=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255],B=new THREE.BoxGeometry(1,1,1),WHL=new THREE.CylinderGeometry(1,1,1,10).rotateZ(Math.PI/2),TKG=new THREE.CylinderGeometry(1,1,1,14).rotateX(Math.PI/2);
 const bx=(sx,sy,sz,x,y,z,c)=>({g:B,s:[sx,sy,sz],p:[x,y,z],c:hx(c)}),wh=(x,y,z,r)=>({g:WHL,s:[.35,r,r],p:[x,y,z],c:hx(0x15181c)}),tk=(r,l,x,y,z,c)=>({g:TKG,s:[r,r,l],p:[x,y,z],c:hx(c)});
 const tractor=()=>[bx(1.7,.8,2.6,0,.8,0,0xf2b705),bx(1.6,1.1,1.3,0,1.6,-.4,0xf2b705),bx(1.7,.1,1.5,0,2.2,-.4,0x30363d),wh(.9,.4,-.9,.4),wh(-.9,.4,-.9,.4),wh(.9,.4,.9,.4),wh(-.9,.4,.9,.4)];
 const train=()=>{const a=tractor(),tn=[0x2f3a46,0x7c4a2d,0x1f2937];for(let i=0;i<3;i++){const z=4.2+i*4;a.push(bx(2,.2,3.4,0,.65,z,0x8d97a2),bx(1.7,1,2.9,0,1.25,z,tn[i]),wh(.95,.35,z-1.1,.35),wh(-.95,.35,z-1.1,.35),wh(.95,.35,z+1.1,.35),wh(-.95,.35,z+1.1,.35),bx(.15,.15,1.3,0,.55,z-2.3,0x30363d))}return a};
 const wheels6=()=>[wh(1.2,.55,-3.2,.55),wh(-1.2,.55,-3.2,.55),wh(1.2,.55,1.6,.55),wh(-1.2,.55,1.6,.55),wh(1.2,.55,3.4,.55),wh(-1.2,.55,3.4,.55)];
 const fuel=()=>[bx(2.5,.5,9,0,.9,0,0x2a2f35),bx(2.4,1.8,2.2,0,1.9,-3.4,0xf1f5f9),tk(1.2,6,0,2.1,1.2,0xe8edf1),tk(1.25,.8,0,2.1,1.2,0xdc2626),...wheels6()];
 const cater=()=>[bx(2.5,.5,9,0,.9,0,0x2a2f35),bx(2.3,1.7,2,0,1.8,-3.2,0xf1f5f9),bx(2.5,2.6,5,0,3.4,1.2,0xdfe5ea),bx(2.52,.4,5.02,0,3,1.2,0x1d4ed8),...wheels6()];
 const gpu=()=>[bx(1,1,1.6,0,.9,0,0xf2b705),bx(.12,.12,1.2,0,.5,-1.4,0x30363d),wh(.55,.35,.4,.35),wh(-.55,.35,.4,.35)];
 const fire=()=>[bx(2.5,.5,9,0,.9,0,0x2a2f35),bx(2.4,1.8,2.2,0,1.9,-3.4,0xc81e1e),tk(1.2,6,0,2.1,1.2,0xc81e1e),bx(.6,.2,6,0,3.5,1.2,0xe5e7eb),bx(2.45,.3,6.2,0,1.5,1.2,0xf1f5f9),...wheels6()];
 const VM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.12}),D=new THREE.Object3D();
 const GEO={train:mg(train()),fuel:mg(fuel()),cater:mg(cater()),gpu:mg(gpu()),fire:mg(fire())};
 const metalM=mat(0xb4bdc6,{metalness:.35,roughness:.5,side:THREE.DoubleSide}),wallM=mat(0x9aa7b5),doorM=mat(0x39434f),fenceTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.strokeStyle='rgba(175,180,186,1)';g.lineWidth=1.6;g.beginPath();g.moveTo(0,0);g.lineTo(32,32);g.moveTo(32,0);g.lineTo(0,32);g.moveTo(-16,16);g.lineTo(16,48);g.moveTo(16,-16);g.lineTo(48,16);g.stroke();const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=MAXA;return t})();
 RW.forEach((rw,idx)=>{
  const ts=rw.ts,el=rw.el,X=u=>rw.x+ts*u,Z=z=>rw.z+z,box=(w,h,d,m,u,y,z)=>{const o=mesh(new THREE.BoxGeometry(w,h,d),m,X(u),el+y,Z(z));o.castShadow=o.receiveShadow=true;S.add(o);return o};
  if(rw.id=='ALPHA')return;const accent=mat(idx%2?0x059669:0x2563eb),SH=rw.tp=='incheon'?-1820:Math.max(0,rw.gz[rw.gz.length-1]+65-130);
  // 격납고 단지(문은 램프·유도로 쪽을 향함)
  box(78,.14,300,mat(0x585f68),161,.07,365+SH);
  const hangar=(L,Wd,wallH,rise,u,z)=>{const g=new THREE.Group();g.position.set(X(u),el,Z(z));
   const ar=new THREE.CylinderGeometry(Wd/2,Wd/2,L,24,1,false,0,Math.PI);ar.rotateZ(Math.PI/2);const rf=mesh(ar,metalM,0,wallH,0);rf.scale.y=rise/(Wd/2);rf.castShadow=rf.receiveShadow=true;
   const wl=mesh(new THREE.BoxGeometry(L,wallH,Wd),wallM,0,wallH/2,0);wl.castShadow=wl.receiveShadow=true;
   const dh=wallH+rise*.55,dX=-ts*(L/2+.1);g.add(wl,rf,mesh(new THREE.BoxGeometry(L+.4,1.2,Wd+.4),accent,0,wallH-.8,0),mesh(new THREE.BoxGeometry(.5,dh,Wd*.8),doorM,dX,dh/2,0));
   for(let i=-3;i<=3;i++)g.add(mesh(new THREE.BoxGeometry(.6,dh,.25),mat(0x1f2730),dX,dh/2,i*Wd*.8/6));
   obsAdd(X(u),Z(z),L/2+1,Wd/2+1);S.add(g)};
  for(const z of[275,365,455])hangar(70,80,6,14,235,z+SH);
  if(rw.tp=='incheon'){const Q=mat(0x585f68),FW=mat(0xe8ecef),FR=mat(0xc81e1e);box(24,.14,845,Q,290,.07,-1618);box(80,.14,420,Q,160,.07,-1830);box(150,.14,420,Q,370,.07,-1830);
   for(let k=0;k<5;k++){const z=-1640-k*95;hangar(70,80,6,14,235,z);hangar(70,80,6,14,341,z)}
   for(let k=0;k<4;k++){const z=-1700-k*100;obsAdd(X(400),Z(z),13,21);box(24,8,40,FW,400,4,z);box(25,1.2,41,FR,400,8.4,z);for(let i=0;i<3;i++)box(.4,5.5,8,mat(0xb91c1c),387.8,2.75,z-12+i*12)}
   for(let k=0;k<3;k++){obsAdd(X(490),Z(-1730-k*150),31,71);box(60,13,140,mat(0xc3c9d0),490,6.5,-1730-k*150);box(61,1,141,accent,490,13.2,-1730-k*150);for(let i=0;i<6;i++)box(.4,5,5.5,doorM,459.8,2.5,-1790-k*150+i*20)}
   for(const u of[530,555])for(const z of[-1990,-1960,-1930]){const t=mesh(new THREE.CylinderGeometry(9,9,12,20),mat(0xe9ecef,{metalness:.2,roughness:.5}),X(u),el+6,Z(z));t.castShadow=t.receiveShadow=true;S.add(t)}}
  else for(const z of[545,635]){hangar(70,80,6,14,235,z+SH);box(78,.14,100,mat(0x585f68),161,.07,z+SH)}
  // 화물/정비 창고 + 하역구
  box(60,13,140,mat(0xc3c9d0),368,6.5,410+SH);box(61,1,141,accent,368,13.2,410+SH);obsAdd(X(368),Z(410+SH),31,71);
  for(let i=0;i<6;i++)box(.4,5,5.5,doorM,337.8,2.5,360+i*20+SH);
  // 정비동 추가 (일반 공항)
  if(rw.tp!='incheon')for(const zz of[530,600]){box(50,12,40,mat(0xc3c9d0),368,6,zz+SH);box(51,1,41,accent,368,12.2,zz+SH);obsAdd(X(368),Z(zz+SH),26,21);for(let i=0;i<3;i++)box(.4,5,8,doorM,342.8,2.5,zz-12+i*12+SH)}
  // 소방서 + 소방차
  obsAdd(X(470),Z(250+SH),13,21);box(24,8,40,mat(0xe8ecef),470,4,250+SH);box(25,1.2,41,mat(0xc81e1e),470,8.4,250+SH);
  for(let i=0;i<3;i++)box(.4,5.5,8,mat(0xb91c1c),457.8,2.75,238+i*12+SH);
  // 연료 저장소
  box(56,.2,56,mat(0x7a7f85),507.5,.1,575+SH);
  for(const u of[495,520])for(const z of[560,590]){const t=mesh(new THREE.CylinderGeometry(9,9,12,20),mat(0xe9ecef,{metalness:.2,roughness:.5}),X(u),el+6,Z(z+SH));t.castShadow=t.receiveShadow=true;S.add(t,mesh(new THREE.ConeGeometry(9.2,1.6,20),mat(0xc3c9d0),X(u),el+12.8,Z(z+SH)))}
  // 외곽 울타리 (활주로 진입축은 열어 둠)
  {const seg=(u0,z0,u1,z1)=>{const x0=X(u0),x1=X(u1),a=Z(z0),b=Z(z1),L=Math.hypot(x1-x0,b-a),ft=fenceTex.clone();ft.needsUpdate=true;ft.repeat.set(L/1.6,1.5);
    const m=new THREE.MeshStandardMaterial({map:ft,alphaTest:.4,side:THREE.DoubleSide,roughness:.6,metalness:.4}),pl=mesh(new THREE.PlaneGeometry(L,2.4),m,(x0+x1)/2,el+1.3,(a+b)/2);pl.rotation.y=-Math.atan2(b-a,x1-x0);S.add(pl);
    const n=Math.max(2,Math.round(L/15)),im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.07,.07,2.8,5),mat(0x8d97a2),n+1);
    for(let i=0;i<=n;i++){D.rotation.set(0,0,0);D.scale.set(1,1,1);D.position.set(x0+(x1-x0)*i/n,el+1.4,a+(b-a)*i/n);D.updateMatrix();im.setMatrixAt(i,D.matrix)}im.frustumCulled=false;S.add(im)};
   {const FE=715+(rw.xr||0);const FZ=rw.tz?rw.tz+110:1860;seg(-112,-FZ,-112,FZ);seg(FE,-FZ,FE,FZ);for(const z of[-FZ,FZ]){seg(60,z,FE,z);seg(-112,z,-60,z)}}}
  // 계류장 지상 차량
  const L={train:[],fuel:[],cater:[],gpu:[],fire:[]},put=(t,u,z,yaw)=>{if(!pkOk(X(u),Z(z),4,7))return;L[t].push([X(u),Z(z),yaw]);if(u>=395)STN[t].push({x:X(u),z:Z(z)})};
  const GG=rw.gz;for(let k=-1;k<GG.length;k++){const zc=(k<0?GG[0]-95:GG[k])+47.5,fl=k%2?Math.PI:0;
   put('train',401,zc+(fl?14:-14),fl);
   const ty=['fuel','cater','gpu'][((k+2)%3+3)%3];put(ty,414,zc+(k%2?-9:9),k%2?0:Math.PI);if(ty=='gpu')put('gpu',414,zc+(k%2?9:-9),0);
   put('train',240,zc+(fl?-14:14),fl?0:Math.PI);put('gpu',250,zc-8,Math.PI/2);put(k%2?'fuel':'cater',258,zc+3,0)}
  {const tr=L.train.filter(q=>Math.abs((q[0]-rw.x)*ts-401)<2);if(tr.length){const cx=tr.reduce((a,q)=>a+q[0],0)/tr.length,cz=tr.reduce((a,q)=>a+q[1],0)/tr.length;STN.depot.push({x:cx,z:cz});{const zs=tr.map(q=>q[1]),z0=Math.min(...zs)-60,z1=Math.max(...zs)+60,rx=rw.x+ts*408;STN.rd.push({x:rx,z0,z1});S.add(mesh(new THREE.BoxGeometry(6,.12,z1-z0),mat(0x2a2d31),rx,el+.06,(z0+z1)/2),mesh(new THREE.BoxGeometry(.3,.13,z1-z0),mat(0xf5d90a),rx,el+.07,(z0+z1)/2))}S.add(mesh(new THREE.BoxGeometry(10,.16,22),mat(0x585f68),cx,el+.08,cz));const cv=document.createElement('canvas');cv.width=256;cv.height=64;const g2=cv.getContext('2d');g2.fillStyle='rgba(8,15,22,.8)';g2.fillRect(0,0,256,64);g2.strokeStyle='#f59e0b';g2.lineWidth=4;g2.strokeRect(2,2,252,60);g2.fillStyle='#f59e0b';g2.font='bold 24px sans-serif';g2.textAlign='center';g2.fillText('수하물 집하장',128,42);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));sp.scale.set(44,11,1);sp.position.set(cx,el+16,cz);S.add(sp)}}
  for(let i=0;i<3;i++)put('fire',449,238+i*12+SH,ts*Math.PI/2);
  for(let i=0;i<4;i++)put(i%2?'cater':'fuel',331,370+i*30+SH,Math.PI/2*ts);
   for(let i=0;i<4;i++)STN.maint.push({x:X(316),z:Z(370+i*30+SH)});
   {const cv=document.createElement('canvas');cv.width=256;cv.height=64;const g2=cv.getContext('2d');g2.fillStyle='rgba(8,15,22,.8)';g2.fillRect(0,0,256,64);g2.strokeStyle='#38bdf8';g2.lineWidth=4;g2.strokeRect(2,2,252,60);g2.fillStyle='#38bdf8';g2.font='bold 26px sans-serif';g2.textAlign='center';g2.fillText('정비 센터',128,42);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));sp.scale.set(44,11,1);sp.position.set(X(331),el+22,Z(415+SH));S.add(sp)}
  if(rw.tp=='incheon'){for(const s0 of rw.seg)for(const t in L)L[t]=L[t].filter(q=>{const u=(q[0]-rw.x)*ts;return!(u>318&&u<470&&[-1,1].some(g=>Math.abs(q[1]-Z(s0[0]+g*(s0[1]/2+20)))<30))})}
  for(const t in L){const a=L[t];if(!a.length)continue;const im=new THREE.InstancedMesh(GEO[t],VM,a.length);
   a.forEach((q,i)=>{D.rotation.set(0,q[2],0);D.scale.set(1,1,1);D.position.set(q[0],el+.13,q[1]);D.updateMatrix();im.setMatrixAt(i,D.matrix)});im.frustumCulled=false;im.castShadow=true;S.add(im)}
 });

 // ===== ALPHA 중앙부 채우기: 연료 구역 · 연료 저장소 · 격납고 단지 · 화물창고 · 소방서 · 지상 차량 =====
 {const rw=RW[0],ts=rw.ts,el=rw.el,Cx=rw.x+ts*600,W=d=>Cx+d,Z=z=>rw.z+z,acc=mat(0x2563eb),pad=mat(0x585f68),roadM2=mat(0x303338,{roughness:.95}),dkm=mat(0x2b3440);
  const box=(w,h,d,m,dd,y,z)=>{const o=mesh(new THREE.BoxGeometry(w,h,d),m,W(dd),el+y,Z(z));o.castShadow=o.receiveShadow=true;S.add(o);return o};
  const hang=(dd,z,sd)=>{const L=70,Wd=80,wH=6,rs=14,g=new THREE.Group();g.position.set(W(dd),el,Z(z));
   const ar=new THREE.CylinderGeometry(Wd/2,Wd/2,L,24,1,false,0,Math.PI);ar.rotateZ(Math.PI/2);const rf=mesh(ar,metalM,0,wH,0);rf.scale.y=rs/(Wd/2);rf.castShadow=rf.receiveShadow=true;
   const wl=mesh(new THREE.BoxGeometry(L,wH,Wd),wallM,0,wH/2,0);wl.castShadow=wl.receiveShadow=true;const dh=wH+rs*.55,dX=sd*(L/2+.1);
   g.add(wl,rf,mesh(new THREE.BoxGeometry(L+.4,1.2,Wd+.4),acc,0,wH-.8,0),mesh(new THREE.BoxGeometry(.5,dh,Wd*.8),doorM,dX,dh/2,0));
   for(let i=-3;i<=3;i++)g.add(mesh(new THREE.BoxGeometry(.6,dh,.25),mat(0x1f2730),dX,dh/2,i*Wd*.8/6));obsAdd(W(dd),Z(z),L/2+1,Wd/2+1);S.add(g)};
  const VL={train:[],fuel:[],cater:[],gpu:[],fire:[]},put=(t,dd,z,yaw)=>{if(!pkOk(W(dd),Z(z),4,7))return;VL[t].push([W(dd),Z(z),yaw]);STN[t].push({x:W(dd),z:Z(z)})};
  const lab=(t,c,w,h,x,y,z)=>{const cv=document.createElement('canvas');cv.width=256;cv.height=64;const g=cv.getContext('2d');g.fillStyle='rgba(8,15,22,.8)';g.fillRect(0,0,256,64);g.strokeStyle=c;g.lineWidth=4;g.strokeRect(2,2,252,60);g.fillStyle=c;g.font='bold 26px sans-serif';g.textAlign='center';g.fillText(t,128,42);
   const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));sp.scale.set(w,h,1);sp.position.set(x,y,z);S.add(sp)};
  for(const sg of[-1,1]){
   // 서비스 도로(중앙축)
   box(14,.12,1060,roadM2,0,.06,sg*1115);
   // 소방서 + 소방차 3대
   obsAdd(W(0),Z(sg*650),16,21);box(30,8,40,mat(0xe8ecef),0,4,sg*650);box(31,1.2,41,mat(0xc81e1e),0,8.4,sg*650);for(let i=0;i<3;i++)box(8,5.5,.4,mat(0xb91c1c),-10+i*10,2.75,sg*(650-20.3));
   for(let i=0;i<3;i++)put('fire',-10+i*10,sg*616,0);
   // 연료 저장소: 대형 탱크 6기 + 방유제 패드
   box(120,.14,100,mat(0x7a7f85),-75,.07,sg*735);
   for(const dd of[-105,-75,-45])for(const z of[710,760]){const t=mesh(new THREE.CylinderGeometry(9,9,12,20),mat(0xe9ecef,{metalness:.2,roughness:.5}),W(dd),el+6,Z(sg*z));t.castShadow=t.receiveShadow=true;S.add(t,mesh(new THREE.ConeGeometry(9.2,1.6,20),mat(0xc3c9d0),W(dd),el+12.8,Z(sg*z)))}
   lab('연료 저장소','#fb923c',44,11,W(-75),el+24,Z(sg*735));
   // 화물/정비 창고
   obsAdd(W(75),Z(sg*735),56,31);box(110,13,60,mat(0xc3c9d0),75,6.5,sg*735);box(111,1,61,acc,75,13.2,sg*735);for(let i=0;i<7;i++)box(5.5,5,.4,doorM,30+i*15,2.5,sg*(735-30.3));
   STN.depot.push({x:W(75),z:Z(sg*(735-55))});lab('수하물 집하장','#f59e0b',44,11,W(75),el+16,Z(sg*(735-55)));box(120,.14,50,pad,75,.07,sg*(735-55));lab('화물 터미널','#38bdf8',44,11,W(75),el+22,Z(sg*735));
   // 연료 충전 구역 2개소(유도로 바로 옆): 항공기가 들어와 보급
   for(const[dd,zz]of[[-108,sg*900],[108,sg*900]]){const fx=W(dd),fz=Z(zz);box(34,.1,34,mat(0x6a4a20),dd,.19,zz);
    const bcn=new THREE.Mesh(new THREE.CylinderGeometry(6,6,45,20,1,true),new THREE.MeshBasicMaterial({color:0xfb923c,transparent:true,opacity:.24,side:THREE.DoubleSide,depthWrite:false}));bcn.position.set(fx,el+22,fz);S.add(bcn);
    lab('연료 구역','#fb923c',44,11,fx,el+53,fz);
    const tk=mesh(new THREE.CylinderGeometry(1.6,1.6,7,12),mat(0xf1f5f9),fx+(dd<0?-9:9),el+2.9,fz);tk.rotation.x=Math.PI/2;S.add(tk,mesh(new THREE.BoxGeometry(3,2.4,3),mat(0xef4444),fx+(dd<0?-9:9),el+1.7,fz+5.5));
    [6,26,46].forEach(y=>GLP.push(fx,el+y,fz,.98,.57,.24,36));FZ.push({x:fx,z:fz,r:17,i:0})}
   // 격납고 단지: 중앙축 양옆 5동씩, 문은 유도로(±150) 쪽
   for(let k=0;k<5;k++){const z=sg*(1070+k*95);for(const sd of[-1,1]){hang(sd*75,z,sd);box(34,.14,90,pad,sd*121,.07,z)}
    put('gpu',-122,z+10,Math.PI/2);put('fuel',122,z-12,0);put(k%2?'cater':'train',-122,z-14,0)}
   box(90,.14,40,pad,0,.07,sg*1550);box(50,13,40,mat(0xc3c9d0),0,6.5,sg*1560);box(51,1,41,acc,0,13.2,sg*1560);lab('정비동','#38bdf8',44,11,W(0),el+22,Z(sg*1560));obsAdd(W(0),Z(sg*1560),26,21);
   // 정비동 추가: 1560열 좌우 + 1625열 3동 (서비스 도로 끝)
   for(const[dd,zz]of[[-90,1560],[90,1560],[-90,1625],[0,1625],[90,1625]]){const z=sg*zz;box(50,13,40,mat(0xc3c9d0),dd,6.5,z);box(51,1,41,acc,dd,13.2,z);obsAdd(W(dd),Z(z),26,21);box(60,.14,28,pad,dd,.07,z-sg*34);lab('정비동','#38bdf8',34,8,W(dd),el+20,Z(z));for(let i=0;i<3;i++)box(10,5,.4,doorM,dd-12+i*12,2.5,z-sg*20.3)}}
  for(const t in VL){const a=VL[t];if(!a.length)continue;const im=new THREE.InstancedMesh(GEO[t],VM,a.length);a.forEach((q,i)=>{D.rotation.set(0,q[2],0);D.scale.set(1,1,1);D.position.set(q[0],el+.13,q[1]);D.updateMatrix();im.setMatrixAt(i,D.matrix)});im.frustumCulled=false;im.castShadow=true;S.add(im)}}
}catch(e){console.error('airportExpand',e)}
// ===== 탑승교(제트브리지): 로툰다 + 3단 신축 터널 + 회전 캡 + 캐노피 + 바퀴 지지대. 기체 좌표계(코=-z, 좌현=-x) =====
function makeBridge(gx,el,gz,yaw){
 if(!BM)BM={body:mat(0xdfe4e8,{roughness:.55,metalness:.2}),dark:mat(0x2b3036,{roughness:.9}),grey:mat(0x7b838b,{roughness:.6,metalness:.3}),blue:mat(0x0b4f7d,{roughness:.5}),glass:new THREE.MeshStandardMaterial({color:0x10202e,roughness:.15,metalness:.5}),yel:new THREE.MeshBasicMaterial({color:0xfacc15}),tire:mat(0x15181c,{roughness:.95})};
 const G=new THREE.Group();G.position.set(gx,el,gz);G.rotation.y=yaw;
 const bx=(w,h,d,m,x,y,z,p)=>{const o=mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);o.castShadow=o.receiveShadow=true;(p||G).add(o);return o},
  cy=(r,h,m,x,y,z,p)=>{const o=mesh(new THREE.CylinderGeometry(r,r,h,24),m,x,y,z);o.castShadow=o.receiveShadow=true;(p||G).add(o);return o};
 const dx=BR_C[0]-BR_R[0],dz=BR_C[1]-BR_R[1],L1=Math.hypot(dx,dz),th=Math.atan2(dx,dz);
 // 로툰다(터미널 접속부) + 기둥
 cy(3.1,3.6,BM.body,BR_R[0],BR_YR+1.4,BR_R[1]);cy(3.14,.35,BM.blue,BR_R[0],BR_YR+.9,BR_R[1]);cy(.6,BR_YR-.4,BM.grey,BR_R[0],(BR_YR-.4)/2,BR_R[1]);
 const Y=new THREE.Group();Y.position.set(BR_R[0],0,BR_R[1]);Y.rotation.y=th;G.add(Y);
 const Pt=new THREE.Group();Pt.position.set(0,BR_YR,0);Pt.rotation.x=Math.atan((BR_YR-BR_YD)/L1);Y.add(Pt);
 // 3단 신축 터널
 const secs=[[3.4,3.0],[3.1,2.8],[2.8,2.6]].map(([w,h],k)=>{const g=new THREE.Group();Pt.add(g);bx(w,h,1,BM.body,0,h/2,0,g);bx(w+.04,.22,1,BM.blue,0,h*.3,0,g);const gl=bx(w+.06,.8,1,BM.glass,0,h*.68,0,g);bx(w-.2,.12,1,BM.dark,0,.06,0,g);return{g,gl}});
 // 바퀴 달린 지지대
 const col=new THREE.Group();Y.add(col);const legs=[-1.15,1.15].map(x=>{const l=bx(.35,1,.35,BM.grey,x,.5,0,col);const w=mesh(new THREE.CylinderGeometry(.45,.45,.35,16).rotateZ(Math.PI/2),BM.tire,x,.45,0);col.add(w);return l}),beam=bx(2.9,.3,.5,BM.grey,0,1,0,col);
 // 회전 캡 + 캐노피
 const cab=new THREE.Group();Y.add(cab);cy(1.65,3.1,BM.body,0,1.55,0,cab);bx(3.0,3.1,2.8,BM.body,0,1.55,1.4,cab);bx(3.04,.8,1.6,BM.glass,0,2.1,1.5,cab);bx(3.02,.14,2.8,BM.yel,0,.1,1.4,cab);const hood=new THREE.Group();cab.add(hood);
 G.u={secs,Y,Pt,col,legs,beam,cab,hood,L1,s:-1};bridgeSet({br:G},0);return G}
/* 탑승교 끝(후드): 뒤쪽은 캐빈 단면, 앞쪽은 동체 원통 곡면을 따라 굽어 붙는 주름관 + 고무 가스켓 */
function bridgeHood(u,gp){
 const H=u.hood;while(H.children.length){const c=H.children.pop();c.geometry.dispose()}
 const sc=gp.sc||1.8,D=-gp.cx,Y0=1.05*sc/1.8,Rf=1.28*sc+.02;
 const zf=y=>{const d=y-Y0;return D-Math.sqrt(Math.max(.05,Rf*Rf-d*d))};
 const N=56,K=8,se=(t,n)=>{const c=Math.cos(t),q=Math.sin(t);return[Math.sign(c)*Math.pow(Math.abs(c),2/n),Math.sign(q)*Math.pow(Math.abs(q),2/n)]};
 const B={a:1.5,b:1.55,yc:1.55,n:10},F={a:1.1,b:1.15,yc:1.15,n:5};
 const P0=[],V=[],ix=[],front=[],hvX=[],hvY=[],hvZ=[],hvC=[];
 for(let k=0;k<=K;k++){const f=k/K,e=f*f*(3-2*f),pl=1;
  for(let i=0;i<N;i++){const t=i/N*Math.PI*2,[bx_,by_]=se(t,B.n),[fx,fy]=se(t,F.n),
    xb=bx_*B.a,yb=B.yc+by_*B.b,xf=fx*F.a,yf=F.yc+fy*F.b,zF=zf(yf);
   let x=xb+(xf-xb)*e,y=yb+(yf-yb)*e,z=2.8+(zF-2.8)*f;const yc=B.yc+(F.yc-B.yc)*e;if(i==0)hvC.push(yc);V.push(x,y,z);
   if(k==K){front.push(new THREE.Vector3(xf,yf,zF-.08));hvX.push(xf);hvY.push(yf);hvZ.push(zF-.08)}}}
 for(let k=0;k<K;k++)for(let i=0;i<N;i++){const a=k*N+i,b=k*N+(i+1)%N,c=a+N,d=b+N;ix.push(a,b,c,b,d,c)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(ix);g.computeVertexNormals();
 const bm=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x2b3036,roughness:.9,side:THREE.DoubleSide}));bm.castShadow=true;H.add(bm);
 const tg=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(front,true),N*2,.15,8,true),rubM());H.add(tg);
 u.hv={g,tg,N,K,xf:hvX,yf:hvY,zN:hvZ,V0:Float32Array.from(V),yc:hvC,zFlat:Math.max(...hvZ)+.4,hit:null,t:0,tg0:0,tgt:0};bridgeHoodApply(u,0)}
function rubM(){return window._rub||(window._rub=new THREE.MeshStandardMaterial({color:0x0f1113,roughness:.96,metalness:0}))}
// 고무 패킹: 접근 중에는 살짝 접혀 있다가, 기체에 닿을 때 동체 곡면/각도에 맞춰 늘어나 밀착
function bridgeHoodApply(u,e){const hv=u.hv,N=hv.N,K=hv.K,pos=hv.g.attributes.position,zf=[],V0=hv.V0,amp=.075*Math.sin(Math.PI*e);
 // 접근 중에는 평평한 끝면 + 촘촘히 접힌 주름관, 기체에 닿으면 천천히 펴지며 동체 곡면/문에 밀착
 for(let i=0;i<N;i++){const zh=hv.hit&&hv.hit[i]!=null?hv.hit[i]:hv.zN[i];zf.push(hv.zFlat+(zh-hv.zFlat)*e)}
 for(let k=0;k<=K;k++){const f=k/K,pl=(k>0&&k<K)?1+(k%2?amp:0):1,yc=hv.yc[k];for(let i=0;i<N;i++){const o=(k*N+i)*3;pos.setXYZ(k*N+i,V0[o]*pl,yc+(V0[o+1]-yc)*pl,k?2.8+(zf[i]-2.8)*f:V0[o+2])}}
 pos.needsUpdate=true;hv.g.computeVertexNormals();hv.g.computeBoundingSphere();
 const pts=zf.map((z,i)=>new THREE.Vector3(hv.xf[i],hv.yf[i],z-.02));hv.tg.geometry.dispose();hv.tg.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),N*2,.15,8,true)}
function bridgeFit(u,s){const hv=u.hv;if(!hv)return;hv.tgt=s>=.999?1:0;
 if(hv.tgt&&!hv.hit){const H=u.hood;H.updateWorldMatrix(true,true);fus.updateWorldMatrix(true,true);const rc=hv.rc||(hv.rc=new THREE.Raycaster()),dir=new V3(0,0,-1).transformDirection(H.matrixWorld);rc.far=8;rc.camera=C;const hit=[];
  for(let i=0;i<hv.N;i++){const o=H.localToWorld(new V3(hv.xf[i],hv.yf[i],hv.zN[i]+3));rc.set(o,dir);let h=null;try{h=rc.intersectObject(fus,true).find(q=>q.object.isMesh&&q.object.visible)}catch(er){}hit.push(h?H.worldToLocal(h.point.clone()).z+.02:null)}hv.hit=hit}}
function hoodTick(dt){for(const g of GS){const u=g.br&&g.br.u,hv=u&&u.hv;if(!hv)continue;const d=hv.tgt-hv.t;if(Math.abs(d)<1e-4)continue;hv.t+=Math.sign(d)*Math.min(Math.abs(d),dt*(d>0?.2:.5));const x=hv.t;if(!hv.tgt&&hv.t<=0)hv.hit=null;bridgeHoodApply(u,x*x*(3-2*x))}}
function bridgeSet(g,s){
 const u=g.br.u,gp=gpf();if(u.s===s&&u.pk===gp.pk)return;u.s=s;u.pk=gp.pk;if(u.hk!==gp.pk){u.hk=gp.pk;bridgeHood(u,gp)}
 const bdx=gp.cx-BR_R[0],bdz=gp.cz-BR_R[1],bth=Math.atan2(bdx,bdz);u.L1=Math.hypot(bdx,bdz);u.Y.rotation.y=bth;u.Pt.rotation.x=Math.atan((BR_YR-gp.yd)/u.L1);
 const sm=x=>x*x*(3-2*x),ex=sm(cl(s/.75,0,1)),sw=sm(cl((s-.3)/.7,0,1)),Lt=12+(u.L1-12)*ex,fl=BR_YR-(BR_YR-gp.yd)*Lt/u.L1;
 const e2=9+(Lt-9)*.5,R=[[0,9],[3,e2],[e2-6,Lt]];
 u.secs.forEach((q,k)=>{const a=R[k][0],b=R[k][1],n=b-a;q.g.scale.z=n;q.g.position.z=(a+b)/2;q.gl.scale.z=Math.max(.05,(n-.8)/n)});
 u.col.position.set(0,0,Lt-1);const h=Math.max(.3,fl-.2);u.legs.forEach(l=>{l.scale.y=h;l.position.y=h/2});u.beam.position.y=h-.1;
 u.cab.position.set(0,fl,Lt);u.cab.rotation.y=sw*(Math.PI/2-bth);try{bridgeFit(u,s)}catch(err){console.error(err)}}

// ===== 터그 격납고: 기체 우측 앞(터미널 쪽)에 위치, 기체 쪽 벽에 셔터 문. 기체 좌표계(코=-z, 우현=+x) =====
function makeGarage(gx,el,gz,yaw){
 const G=new THREE.Group();G.position.set(gx,el,gz);G.rotation.y=yaw;
 const wl=mat(0xcbd2d9,{roughness:.8}),rf=mat(0x5f6a75,{roughness:.7,metalness:.2}),fl=mat(0x2a2f35,{roughness:.95}),
  bx=(w,h,d,m,x,y,z)=>{const o=mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);o.castShadow=o.receiveShadow=true;G.add(o);return o};
 bx(.4,5.5,10,wl,53.3,2.75,-43);bx(12,5.5,.4,wl,47.5,2.75,-47.8);bx(12,5.5,.4,wl,47.5,2.75,-38.2);
 bx(.4,5.5,2.5,wl,41.7,2.75,-46.75);bx(.4,5.5,2.5,wl,41.7,2.75,-39.25);bx(.4,1.1,5,wl,41.7,4.95,-43);
 bx(13,.45,11.2,rf,47.5,5.75,-43);bx(11.6,.08,9.6,fl,47.5,.05,-43);bx(.1,.25,5.1,BM.yel,41.45,4.55,-43);
 const door=bx(.25,4.4,5,BM.grey,41.5,2.2,-43);G.u=door;return G}
function pbPath(g,s){const S1=g.cu-290-PR,A=PR*Math.PI/2,sz=g.sz;
 if(s<=S1)return[g.cu-s,g.zl,-1,0];s-=S1;
 if(s<=A){const f=s/PR;return[g.cu-S1-PR*Math.sin(f),g.zl-sz*PR+sz*PR*Math.cos(f),-Math.cos(f),-sz*Math.sin(f)]}
 s-=A;return[290,g.zl-sz*PR-sz*s,0,-sz]}
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
function tugSteer(tx,tz,dt,rate){const want=Math.atan2(-tx,-tz),cur=TUGO.rotation.y;TUGO.rotation.y=cur+Math.max(-rate*dt,Math.min(rate*dt,wrapA(want-cur)))}
// 기종 프로필: 모델 z는 s*l, x/y는 s 배. 앞바퀴(모델 z=-7.2)가 항상 정지선에 서고, 도어는 앞바퀴 바로 뒤
var _gp=null,_gk='';const _ngw=new V3();
function gpf(){let T=null;try{T=ACT[ACI>>1]}catch(e){}T=T||{s:1.8,l:1};const fl=(T.spec&&T.spec.fl)||1,key=T.s+'/'+T.l+'/'+fl;if(_gk===key)return _gp;_gk=key;const k=T.s*T.l*fl,ng=7.2*k;
 return _gp={pk:key,sc:T.s,k,ng,dl:NG-ng,yd:3.35*T.s/1.8,cx:-(3.35+1.25*T.s),cz:-(NG-.26*k),tc:Math.max(.85,Math.min(1.2,T.s/1.8)),pf:Math.max(.8,Math.min(1.2,1.8/T.s))}}
function pxT(n){return Math.max(3.5,7*n/143)}
function bez(o,A,C,B,t){const a=(1-t)*(1-t),b=2*(1-t)*t,c=t*t;o.set(a*A.x+b*C.x+c*B.x,0,a*A.z+b*C.z+c*B.z)}
function tgGate(){if(!st||CFG.free)return null;if(!st.tg||st.tg.i!=st.tgt){const L=GS.filter(q=>q.i==st.tgt);st.tg=L[st.tgt==CFG.dst?(CFG.dgate|0)%L.length:Math.floor(Math.random()*L.length)]}return st.tg}
function svcLeaving(q){return q.ph<0||(q.ph==2&&!q.re)}
function pbReq(){if(!st||st.dead||st.air||st.pb)return;if(CLN.ph>=0&&CLN.ph!=4){toast(CLN.ph==5?'청소 차량이 연결돼 있어요 — "모든 연결 해제" 후 푸시백하세요':'청소팀이 작업 중이에요 — 끝날 때까지 기다려요','w');return}if(window.SVX&&!(svcLeaving(SVX.cat)&&svcLeaving(SVX.bag))){toast('케이터링·수하물 차량이 작업·연결 중이에요 — "모든 연결 해제"를 먼저 누르세요','w');return}if((FO&&FO.ph!=3&&FO.ph!=4)||(GPS.ph>=0&&GPS.ph<3)){toast('연료차·GPU가 연결돼 있어요 — "모든 연결 해제"를 먼저 누르세요','w');return}RT2=null;if(!st.gate)return toast('게이트 정지선 안에 서야 터그를 부를 수 있어요','w');if(st.bd>0)return toast('승객 탑승/하차가 끝날 때까지 기다려요','w');if(window.chRemoving&&chRemoving())return;st.pb={ph:0,t:0,d:-(P.position.x-st.gate.x)*st.gate.ts,g:st.gate};tugOK=0;TUGO.scale.setScalar(gpf().tc);let pf=0;if(!CFG.free&&st.pax){pf=apD(st.dep==null?CFG.dep:st.dep).big?350:150;MONEY-=pf;LED.svc+=pf;sv()}toast('터그 트럭 호출 — 푸시백 준비'+(pf?' · 서비스료 -$'+pf.toLocaleString():''),'g')}
function gateTick(dt){try{hoodTick(dt)}catch(err){console.error(err)}
 if(!st)return;const p=P.position,V=st.v,gp=gpf(),dl=gp.dl,ngd=st.ngd||gp.ng;
 if(!st.dead&&!st.air&&!st.pb){
  if(!st.gate){if(V.length()<3.2)for(const g of GS)if(Math.hypot(p.x-(g.x+g.ts*dl),p.z-g.z)<g.r){st.gate=g;toast('게이트 '+g.n+' 접현 · '+(ACT[ACI>>1]||ACT[0]).n+' (앞바퀴 정지선 · 탑승교 도어 높이 맞춤)','g');break}}
  else{const g=st.gate,k=Math.min(1,dt*2.2);P.updateMatrixWorld(true);gearG.children[0].getWorldPosition(_ngw);{const ex=g.ox+g.ts*388-_ngw.x,ez=g.z-_ngw.z;p.x+=ex*k;p.z+=ez*k;st.ngd=(_ngw.x-p.x)*g.ts}QD.setFromEuler(ED.set(0,g.yaw,0,'YXZ'));P.quaternion.slerp(QD,k);V.x=V.z=0;
   if(st.thr>.2&&(pbT-=dt)<0){pbT=4;toast('게이트에 묶여 있어요 — 푸시백(T)이 필요해요','w')}
   }}
 const pb=st.pb;
 if(pb&&!st.dead){const g=pb.g,L=XL.set(0,0,-g.ts),T=TUGO;pb.t+=dt;V.x=V.z=0;
  const nose=XF.set(g.ts,0,0),H=XB.set(g.x,0,g.z).addScaledVector(nose,NG+7.3*gp.tc);
  if(pb.ph==0){ // 곡선 접근: 옆 대기구역 → 노즈 앞, 도착 시 기체를 정면으로 바라봄
   const D=9,a=Math.min(1,pb.t/D),e=a*a*(3-2*a);
   if(!pb.S0){const o=XA.set(g.x,0,g.z);pb.S0=o.clone().addScaledVector(nose,43).addScaledVector(L,-44);pb.C=o.clone().addScaledVector(nose,43)}
   T.visible=true;bez(XA,pb.S0,pb.C,H,e);T.position.copy(XA);
   const t1=Math.min(.999,e),dx=2*(1-t1)*(pb.C.x-pb.S0.x)+2*t1*(H.x-pb.C.x),dz=2*(1-t1)*(pb.C.z-pb.S0.z)+2*t1*(H.z-pb.C.z);
   if(!tugOK){T.rotation.y=Math.atan2(-dx,-dz);tugOK=1}else tugSteer(dx,dz,dt,3);
   if(a>=1){pb.ph=1;pb.t=0}}
  else if(pb.ph==1){T.position.copy(H);T.rotation.y=g.yaw+Math.PI;const hooked=(FO&&FO.ph==3)||GPS.ph==3||(window.SVX&&[SVX.cat,SVX.bag].some(q=>q.ph==2&&q.u>0));if(hooked&&!pb.wm){pb.wm=1;toast('터그 대기 — 호스·케이블·장비가 분리되면 출발해요')}if(pb.t>1.4&&!hooked){pb.ph=2;toast('푸시백 시작','g')}}
  else if(pb.ph==2){ // 곡선 푸시백: 직선 → 90° 회전 → 유도선 위로
   const sp=Math.max(.6,Math.min(4*gp.pf,.6+pb.t*1.2*gp.pf,.6+(g.pbL-pb.d)*.7));pb.d=Math.min(g.pbL,pb.d+sp*dt);
   const q=pbPath(g,pb.d),tx=g.ts*q[2],tz=q[3];p.x=g.ox+g.ts*q[0];p.z=g.oz+q[1];
   const yaw=Math.atan2(tx,tz);P.quaternion.setFromEuler(ED.set(0,yaw,0,'YXZ'));
   T.position.set(p.x-tx*(ngd+7.3*gp.tc),0,p.z-tz*(ngd+7.3*gp.tc));T.rotation.y=yaw+Math.PI;
   if(pb.d>=g.pbL-1e-3){pb.ph=3;pb.t=0;pb.P0=T.position.clone();pb.n=new V3(-tx,0,-tz);pb.R=new V3(-pb.n.z,0,pb.n.x)}}
  else{ // 해제: 터그 분리 후 기체는 자유, 터그는 격납고로 복귀
   if(pb.t>1.5){const o=new V3(g.x,0,g.z),C=o.clone().addScaledVector(XF.set(g.ts,0,0),43),B=C.clone().addScaledVector(XL.set(0,0,-g.ts),-44),A=pb.P0.clone(),len=A.distanceTo(C)+C.distanceTo(B);
    RT2={g,A,C,B,D:Math.max(10,len/6.5),t:0,ph:0,open:0};st.pb=null;st.gate=null;st.pa=0;toast('푸시백 완료 — 브레이크 해제 후 유도선을 따라 이동!','g')}}
  T.position.y=g.el}
 else if(TUGO.visible&&!RT2)TUGO.visible=false;
 if(RT2){const r=RT2,T=TUGO;r.t+=dt;T.visible=true;T.position.y=r.g.el;
  if(r.ph==0){const a=Math.min(1,r.t/r.D),e=a*a*(3-2*a);bez(XA,r.A,r.C,r.B,e);T.position.x=XA.x;T.position.z=XA.z;
   const t1=Math.min(.999,e),dx=2*(1-t1)*(r.C.x-r.A.x)+2*t1*(r.B.x-r.C.x),dz=2*(1-t1)*(r.C.z-r.A.z)+2*t1*(r.B.z-r.C.z);tugSteer(dx,dz,dt,2.4);
   r.open=a>.7?1:0;if(a>=1){r.ph=1;r.t=0}}
  else{r.open=r.t<1.2?1:0;if(r.t>1.8){T.visible=false;RT2=null}}}
 for(const g of GS){if(g.door){const o=((st.pb&&st.pb.g===g&&st.pb.ph==0&&st.pb.t<4)||(RT2&&RT2.g===g&&RT2.open))?1:0;g.dr+=(o-g.dr)*Math.min(1,dt*3);const k=1-.97*g.dr;g.door.scale.y=k;g.door.position.y=4.4-2.2*k}
  const t=(g===st.gate&&!st.pb)?1:0;if(Math.abs(g.cur-t)>.001){g.cur+=Math.sign(t-g.cur)*Math.min(Math.abs(t-g.cur),dt*.2);bridgeSet(g,g.cur)}}
}

/* ===== 연료 보급: 게이트 연료차 + 연료 구역 자동 정렬/충전기 ===== */
let FNG=null,FO=null,FLIM=(()=>{try{const v=+localStorage.getItem('sim_flim');return v>=10&&v<=100?v:100}catch(_){return 100}})(),FZarm=1,FZmsg=0,FBC=null,FUt=0,FTX=0,FTZ=0;
/* ===== 지상조업 차량 정밀 모델 키트 ===== */
const VK=(()=>{
 const M={},m=(k,o)=>M[k]||(M[k]=new THREE.MeshStandardMaterial(o)),
 paint=c=>M['p'+c]||(M['p'+c]=new THREE.MeshPhysicalMaterial({color:c,metalness:.35,roughness:.32,clearcoat:1,clearcoatRoughness:.12})),
 dk=m('dk',{color:0x1d2227,metalness:.45,roughness:.6}),rub=m('rub',{color:0x0e0f11,roughness:.93}),chr=m('chr',{color:0xc7ced6,metalness:.95,roughness:.22}),
 gls=m('gls',{color:0x12283a,metalness:.7,roughness:.06}),hl=m('hl',{color:0xffffff,emissive:0xfff2cc,emissiveIntensity:.9}),tl=m('tl',{color:0x7a0b0b,emissive:0xff2a1a,emissiveIntensity:.7}),
 am=new THREE.MeshBasicMaterial({color:0xffa500}),
 hz=(()=>{const c=document.createElement('canvas');c.width=256;c.height=32;const g=c.getContext('2d');g.fillStyle='#facc15';g.fillRect(0,0,256,32);g.fillStyle='#111';for(let x=-32;x<256;x+=32){g.beginPath();g.moveTo(x,32);g.lineTo(x+16,32);g.lineTo(x+48,0);g.lineTo(x+32,0);g.fill()}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return new THREE.MeshStandardMaterial({map:t,roughness:.6})})(),
 bcs=[];
 const add=(p,g,mt,x,y,z)=>{const o=mesh(g,mt,x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o},
 box=(p,w,h,d,mt,x,y,z)=>add(p,new THREE.BoxGeometry(w,h,d),mt,x,y,z),
 cyl=(p,r,l,mt,x,y,z,ax,n)=>{const g=new THREE.CylinderGeometry(r,r,l,n||16);if(ax=='x')g.rotateZ(Math.PI/2);else if(ax=='z')g.rotateX(Math.PI/2);return add(p,g,mt,x,y,z)},
 rod=(p,a,b,r,mt)=>{const A=new V3(...a),d=new V3(...b).sub(A),l=d.length(),o=add(p,new THREE.CylinderGeometry(r,r,l,8),mt,0,0,0);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());return o},
 // 옆모습 [z,y] 윤곽을 폭 w 로 밀어낸 모서리 둥근 차체
 prof=(p,pts,w,mt,bv=.06)=>{const s=new THREE.Shape();pts.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));const g=new THREE.ExtrudeGeometry(s,{depth:w-2*bv,bevelEnabled:true,bevelSize:bv,bevelThickness:bv,bevelOffset:-bv,bevelSegments:3});g.translate(0,0,-(w-2*bv)/2);g.rotateY(-Math.PI/2);g.computeVertexNormals();return add(p,g,mt,0,0,0)},
 wheel=(p,x,z,r,wd)=>{const w=new THREE.Group(),sx=Math.sign(x)||1;w.position.set(x,r,z);p.add(w);
  const tg=new THREE.LatheGeometry([[r*.6,-wd/2],[r*.9,-wd/2],[r,-wd*.34],[r,wd*.34],[r*.9,wd/2],[r*.6,wd/2]].map(v=>new THREE.Vector2(v[0],v[1])),28);tg.rotateZ(Math.PI/2);add(w,tg,rub,0,0,0);
  for(const o of[-.18,0,.18]){const t=add(w,new THREE.TorusGeometry(r*1.001,.008,4,28),dk,o*wd,0,0);t.rotation.y=Math.PI/2}
  cyl(w,r*.6,wd*.8,chr,0,0,0,'x',24);cyl(w,r*.42,.03,dk,sx*wd*.41,0,0,'x',20);cyl(w,r*.16,.1,chr,sx*wd*.45,0,0,'x',10);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;cyl(w,r*.045,.05,chr,sx*wd*.45,Math.cos(a)*r*.29,Math.sin(a)*r*.29,'x',6)}
  const f=add(p,new THREE.TorusGeometry(r*1.16,.045,6,20,Math.PI),dk,x,r,z);f.rotation.y=Math.PI/2;f.scale.z=wd*9;
  (p.userData.wh=p.userData.wh||[]).push({w,r})},
 beacon=(p,x,y,z)=>{cyl(p,.12,.06,dk,x,y,z);const b=add(p,new THREE.SphereGeometry(.11,12,8,0,6.2832,0,1.57),am.clone(),x,y+.03,z);bcs.push(b)},
 lamps=(p,w,y,zf,zr)=>{for(const s of[-1,1]){box(p,.32,.18,.05,chr,s*w*.34,y,zf);box(p,.24,.12,.06,hl,s*w*.34,y,zf-.012);if(zr!=null){box(p,.22,.14,.05,tl,s*w*.38,y,zr);box(p,.1,.14,.055,am,s*w*.25,y,zr)}}},
 // 운전실: 경사 앞유리 + 옆창 + 문틀/손잡이 + 사이드미러 + 그릴 + 번호판 + 경광등
 cab=(p,w,z0,z1,y0,h,c)=>{const y1=y0+h,mid=y0+h*.48,L=z1-z0;
  prof(p,[[z0,y0],[z1,y0],[z1,y1],[z0+L*.34,y1],[z0+.06,mid],[z0,mid-.08]],w,paint(c),.09);
  const ws=box(p,w*.86,Math.hypot(L*.28,y1-mid)*.82,.03,gls,0,(mid+y1)/2+.01,z0+.06+(L*.34-.06)/2-.035);ws.rotation.x=Math.atan2(L*.34-.06,y1-mid);
  for(const s of[-1,1]){const x=s*(w/2+.006);const q=new THREE.Group();p.add(q);
   prof(q,[[z0+.22,mid+.08],[z1-.16,mid+.08],[z1-.16,y1-.14],[z0+L*.4,y1-.14]],.02,gls,.004).position.x=x;
   for(const z of[z0+L*.36,z1-.1])box(q,.015,h*.9,.025,dk,x,y0+h*.48,z);box(q,.015,.025,L*.58,dk,x,y0+.08,z0+L*.65);box(q,.05,.05,.2,chr,x+s*.01,mid-.1,z1-.32);
   rod(p,[s*w/2,mid+.1,z0+.2],[s*(w/2+.24),mid+.22,z0+.1],.022,dk);box(p,.09,.34,.19,dk,s*(w/2+.27),mid+.27,z0+.1);box(p,.012,.28,.14,chr,s*(w/2+.27),mid+.27,z0+.2);
   box(p,.26,.05,L*.4,chr,s*(w/2-.02),y0-.17,z0+L*.62)}
  box(p,w*.5,.2,.04,dk,0,y0+.24,z0-.012);for(let i=0;i<4;i++)box(p,w*.46,.012,.02,chr,0,y0+.17+i*.047,z0-.036);
  box(p,w+.08,.22,.22,dk,0,y0-.06,z0+.04);box(p,.5,.13,.02,paint(0xf8fafc),0,y0-.06,z0-.08);lamps(p,w,y0+.2,z0-.02);
  rod(p,[-.18,mid+.06,z0+.01],[.3,mid+.3,z0+L*.14],.012,dk);beacon(p,0,y1+.03,z1-L*.3)},
 chassis=(p,w,z0,z1,y)=>{for(const s of[-1,1])box(p,.16,.28,z1-z0,dk,s*w*.27,y,(z0+z1)/2);for(let z=z0+.3;z<z1;z+=1.1)box(p,w*.6,.1,.12,dk,0,y,z);
  for(const s of[-1,1]){box(p,.06,.14,(z1-z0)*.42,hz,s*(w/2-.02),y,(z0+z1)/2);cyl(p,.23,.8,chr,s*w*.34,y-.08,(z0+z1)/2-.2,'z')}
  box(p,w,.2,.14,hz,0,y-.02,z1);for(const s of[-1,1]){box(p,.22,.14,.05,tl,s*w*.38,y+.2,z1+.08);box(p,.1,.14,.055,am,s*w*.25,y+.2,z1+.08)}},
 rail=(p,pts,y,h)=>{for(let i=0;i<pts.length;i++){const a=pts[i];cyl(p,.025,h,chr,a[0],y+h/2,a[1],0,8);if(i){const b=pts[i-1];for(const v of[h,h*.55])rod(p,[a[0],y+v,a[1]],[b[0],y+v,b[1]],.02,chr)}}},
 label=(p,t,col,w,h,x,y,z,ry)=>{const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle=col;g.font='bold 78px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,66,500);const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;const o=add(p,new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tx,transparent:true,roughness:.5}),x,y,z);o.rotation.y=ry;o.castShadow=false;return o},
 sides=(p,t,col,w,h,x,y,z)=>{label(p,t,col,w,h,x,y,z,Math.PI/2);label(p,t,col,w,h,-x,y,z,-Math.PI/2)},
 blink=()=>{const t=performance.now()*.006;bcs.forEach((b,i)=>b.material.color.setHex(Math.sin(t+i*1.7)>.2?0xffb300:0x5a3500))},
 roll=g=>{if(!g.visible){g.userData.lp=null;return}const u=g.userData,p=g.position;if(u.lp){const dx=p.x-u.lp.x,dz=p.z-u.lp.z,d=(-Math.sin(g.rotation.y)*dx-Math.cos(g.rotation.y)*dz)/(g.scale.x||1);g.traverse(o=>{if(o.userData.wh)for(const q of o.userData.wh)q.w.rotation.x-=d/q.r})}else u.lp=new V3();u.lp.copy(p)};
 return{paint,dk,rub,chr,gls,hz,hl,add,box,cyl,rod,prof,wheel,beacon,lamps,cab,chassis,rail,label,sides,blink,roll}})();
/* ===== 기체 화물칸 문 · 후방 케이터링 문 · 오수 서비스 포트 (좌현 = 2번 엔진 반대쪽) ===== */
const ACD={cargo:0,cater:0,waste:0,gpu:0,fuel:0,clean:0};
const ACPR=[[-10.6,.035],[-6.2,1.38],[-3.8,1.48],[0,1.5],[4.8,1.46],[7.3,1.3],[9.1,.98],[10.2,.58],[10.8,.12]],acRad=z=>{let i=1;while(i<ACPR.length-1&&z>ACPR[i][0])i++;const a=ACPR[i-1],b=ACPR[i];return a[1]+(b[1]-a[1])*cl((z-a[0])/(b[0]-a[0]),0,1)};
const acPt=(z,a,off=0)=>new V3(-(acRad(z)+off)*Math.sin(a),(acRad(z)+off)*Math.cos(a),z);
const AC_CG={z0:3.35,z1:4.65,a0:1.99,a1:2.55},AC_CT={z0:6.76,z1:7.24,a0:.95,a1:1.745},AC_WS={z:8.6,a:2.84},AC_GP={z0:-8.42,z1:-7.98,a0:2.5,a1:2.86},AC_CL={z0:6.76,z1:7.24,a0:-1.745,a1:-.95};
function acDoors(){if(!fus)return null;if(fus.userData.svd)return fus.userData.svd;
 const D={u:{cargo:0,cater:0,waste:0,gpu:0,fuel:0,clean:0}},LV=ACL[(ACT[ACI>>1]||ACT[0]).al[ACI&1]];
 const patch=(par,d,off,mt,H)=>{const v=[],ix=[],N=10;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const p=acPt(d.z0+(d.z1-d.z0)*i/N,d.a0+(d.a1-d.a0)*j/N,off);if(H)p.sub(H);v.push(p.x,p.y,p.z)}
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const p=i*(N+1)+j,q=p+N+1;ix.push(p,p+1,q,q,p+1,q+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const o=mesh(g,mt);par.add(o);return o};
 const edge=(par,d,off,r,mt,H)=>{const P4=[];for(let i=0;i<=10;i++)P4.push([d.z0+(d.z1-d.z0)*i/10,d.a0]);for(let i=1;i<=10;i++)P4.push([d.z1,d.a0+(d.a1-d.a0)*i/10]);for(let i=1;i<=10;i++)P4.push([d.z1-(d.z1-d.z0)*i/10,d.a1]);for(let i=1;i<10;i++)P4.push([d.z0,d.a1-(d.a1-d.a0)*i/10]);
  const pts=P4.map(q=>{const p=acPt(q[0],q[1],off);if(H)p.sub(H);return p});par.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true,'catmullrom',.05),80,r,5,true),mt))};
 const S2=o=>new THREE.MeshStandardMaterial(Object.assign({side:THREE.DoubleSide},o)),hole=S2({color:0x0b0d0f,roughness:.95}),lit=S2({color:0x6b6a5c,emissive:0x55503a,roughness:.8}),
  sill=S2({color:0xaab2ba,metalness:.9,roughness:.3}),seal=S2({color:0x1b1e22,roughness:.8}),
  navy=new THREE.MeshPhysicalMaterial({color:LV.a,metalness:.3,roughness:.3,clearcoat:1,side:THREE.DoubleSide}),white=new THREE.MeshPhysicalMaterial({color:0xf3f5f7,metalness:.18,roughness:.28,clearcoat:1,side:THREE.DoubleSide}),inner=S2({color:0x9aa56a,roughness:.7});
 const door=(d,H,skin)=>{const open=new THREE.Group();fus.add(open);patch(open,d,.027,hole);patch(open,{z0:d.z0+.1,z1:d.z1-.1,a0:d.a0+.06,a1:d.a0+(d.a1-d.a0)*.4},.03,lit);edge(open,d,.034,.018,sill);open.visible=false;
  const g=new THREE.Group();g.position.copy(H);fus.add(g);patch(g,d,.046,skin,H);patch(g,{z0:d.z0+.02,z1:d.z1-.02,a0:d.a0+.02,a1:d.a1-.02},.036,inner,H);edge(g,d,.048,.007,seal,H);
  const hm=(d.z0+d.z1)/2,h={z0:hm-.09,z1:hm+.09,a0:d.a0+(d.a1-d.a0)*.62,a1:d.a0+(d.a1-d.a0)*.7};patch(g,h,.052,sill,H);return{g,open,H}};
 D.cargo=door(AC_CG,acPt((AC_CG.z0+AC_CG.z1)/2,AC_CG.a0,.02),navy);
 {const am=(AC_CT.a0+AC_CT.a1)/2;D.cater=door(AC_CT,acPt(AC_CT.z0,am,.0),white);const p=acPt((AC_CT.z0+AC_CT.z1)/2,1.2,.056).sub(D.cater.H),w=mesh(new THREE.SphereGeometry(.055,12,8),VK.gls);w.position.copy(p);w.scale.x=.2;D.cater.g.add(w)}
 D.clean=door(AC_CL,acPt(AC_CL.z0,(AC_CL.a0+AC_CL.a1)/2,.0),white);
 // 매립형 서비스 패널: 닫으면 외피와 평평, 열면 안쪽 연결구가 보인다
 const panel=(d,pins)=>{const open=new THREE.Group();fus.add(open);patch(open,d,.0225,hole);edge(open,d,.024,.006,sill);
  const z=(d.z0+d.z1)/2,a=(d.a0+d.a1)/2,n=acPt(z,a,1).sub(acPt(z,a,0)).normalize(),f=new THREE.Group();f.position.copy(acPt(z,a,.024));f.quaternion.setFromUnitVectors(new V3(0,0,1),n);open.add(f);
  for(const[x,y,r,c]of pins){const m=new THREE.MeshStandardMaterial({color:c,metalness:.8,roughness:.35});f.add(mesh(new THREE.TorusGeometry(r,r*.22,8,20),m,x,y,.001),mesh(new THREE.CircleGeometry(r*.7,16),seal,x,y,.002))}
  open.visible=false;const H=acPt(z,d.a0,.0235),lid=new THREE.Group();lid.position.copy(H);fus.add(lid);patch(lid,d,.0235,navy,H);edge(lid,d,.024,.0022,seal,H);return{open,lid}};
 D.waste=panel({z0:AC_WS.z-.15,z1:AC_WS.z+.15,a0:AC_WS.a-.13,a1:AC_WS.a+.13},[[0,0,.06,0xaab2ba],[.085,.05,.018,0x2563eb],[-.085,.05,.018,0xdc2626]]);
 D.gpu=panel(AC_GP,[[-.07,.02,.032,0xd4a017],[0,.02,.032,0xd4a017],[.07,.02,.032,0xd4a017],[-.035,-.065,.016,0xaab2ba],[.035,-.065,.016,0xaab2ba]]);
 {const w=wingG[0];if(w&&w.userData.fp){const f=w.userData.fp,g=new THREE.Group();g.position.set(f.x,f.y-.004,f.z);w.add(g);const R2=(r,m,y)=>{const o=mesh(new THREE.CircleGeometry(r,24).rotateX(Math.PI/2),m,0,y,0);g.add(o);return o};
   const open=new THREE.Group();g.add(open);const a=mesh(new THREE.CircleGeometry(.15,24).rotateX(Math.PI/2),hole),b=mesh(new THREE.TorusGeometry(.055,.014,8,20).rotateX(Math.PI/2),sill,0,-.006,0);open.add(a,b);open.visible=false;
   const lid=new THREE.Group();lid.position.set(0,-.002,-.155);const l=mesh(new THREE.CircleGeometry(.155,24).rotateX(Math.PI/2),S2({color:0xb8bec3,metalness:.8,roughness:.4}),0,0,.155);lid.add(l);g.add(lid);D.fuel={open,lid}}}
 return fus.userData.svd=D}
function acDoorTick(dt){const D=acDoors();if(!D)return;for(const k in ACD){const t=ACD[k],u=D.u[k];D.u[k]=u+cl(t-u,-dt*.55,dt*.55)}
 const e=x=>x*x*(3-2*x),c=e(D.u.cargo),t=D.u.cater,w=e(D.u.waste),gp=e(D.u.gpu),fu=e(D.u.fuel);
 D.cargo.open.visible=c>.01;D.cargo.g.rotation.z=-2.3*c;
 D.cater.open.visible=t>.01;const s=e(Math.min(1,t*3)),r=e(cl((t-.25)/.75,0,1));D.cater.g.position.set(D.cater.H.x-.13*s,D.cater.H.y,D.cater.H.z);D.cater.g.rotation.y=-2.85*r;
 const tc2=D.u.clean,s2=e(Math.min(1,tc2*3)),r2=e(cl((tc2-.25)/.75,0,1));D.clean.open.visible=tc2>.01;D.clean.g.position.set(D.clean.H.x+.13*s2,D.clean.H.y,D.clean.H.z);D.clean.g.rotation.y=2.85*r2;
 D.waste.open.visible=w>.01;D.waste.lid.rotation.z=-1.9*w;D.gpu.open.visible=gp>.01;D.gpu.lid.rotation.z=-1.9*gp;if(D.fuel){D.fuel.open.visible=fu>.01;D.fuel.lid.rotation.x=1.8*fu}}
function acWorld(z,a,off){fus.updateWorldMatrix(true,false);P.updateMatrixWorld(true);return fus.localToWorld(acPt(z,a,off))}

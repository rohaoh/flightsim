(function(){'use strict';
if(window.TaxiwayRouter||!window.ATCManager)return;
const safe=f=>{try{return f()}catch(e){console.error('[TAXI]',e);return null}};
const AP_ALPHA=0; // RW[0] = ALPHA

/* ---------------- 네트워크 생성 (ALPHA + TURN 4: 공통 레이아웃 공항) ---------------- */
const TAXI_NODES=[],TAXI_EDGES=[],NODE={},ADJ={};
// entries: 공항별 { 'ap:36R': [...] } · aps: 지원 공항 · el: 공항별 지면 높이 · why: 미지원 사유
const NET={ready:false,aps:new Set(),entries:{},closedWhy:{},el:{},why:{},meta:{}};
// 공항 하나의 로컬 좌표(a,b) → 월드 좌표 변환을 받아 노드/간선 도우미를 만든다
function mkB(ap,toW,el){const Y=el+.3,KEYS={},key=(a,b)=>Math.round(a*10)+':'+Math.round(b*10);
 const node=(a,b,o)=>{const k=key(a,b);let n=KEYS[k];if(!n){const w=toW(a,b);n={id:'N'+TAXI_NODES.length,ap,x:w[0],y:Y,z:w[1],d:a,lz:b,type:'junction',taxiwayName:null,connectedNodes:[],holdShort:false,runwayEntry:null,turnDirection:null};TAXI_NODES.push(n);NODE[n.id]=n;KEYS[k]=n}
  if(o)for(const q in o){if(q==='taxiwayName'&&n.taxiwayName&&o[q]&&n.taxiwayName!==o[q]){n.taxiwayName+='/'+o[q];continue}n[q]=o[q]}return n};
 const edge=(a,b,name,o)=>{o=o||{};const pts=o.pts||[[a.x,a.z],[b.x,b.z]];let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  const e={id:'E'+TAXI_EDGES.length,ap,from:a.id,to:b.id,taxiwayName:name,direction:o.direction||'both',distance:L,closed:!!o.closed,aircraftRestriction:o.aircraftRestriction||null,runwayEntry:o.runwayEntry||null,occupied:false,pts};
  TAXI_EDGES.push(e);(ADJ[a.id]=ADJ[a.id]||[]).push(e);(ADJ[b.id]=ADJ[b.id]||[]).push(e);
  if(!a.connectedNodes.includes(b.id))a.connectedNodes.push(b.id);if(!b.connectedNodes.includes(a.id))b.connectedNodes.push(a.id);
  if(o.closed)NET.closedWhy[e.id]=o.why||'closed';return e};
 const line=(name,fixed,axis,stops)=>{const s=[...new Set(stops.map(v=>Math.round(v*10)/10))].sort((p,q)=>p-q);
  for(let i=0;i<s.length-1;i++){const a=axis==='z'?node(fixed,s[i],{taxiwayName:name}):node(s[i],fixed,{taxiwayName:name}),b=axis==='z'?node(fixed,s[i+1],{taxiwayName:name}):node(s[i+1],fixed,{taxiwayName:name});edge(a,b,name)}};
 // 기존 ar(cu,cz,r,a0,a1)과 같은 방식의 원호 (로컬 좌표, 도 단위)
 const arc=(cu,cz,r,a0,a1)=>{const o=[];for(let i=0;i<=10;i++){const a=(a0+(a1-a0)*i/10)*Math.PI/180;o.push(toW(cu+r*Math.cos(a),cz+r*Math.sin(a)))}return o};
 const entry=(rwName,holdId,conn,tora,z)=>{(NET.entries[ap+':'+rwName]=NET.entries[ap+':'+rwName]||[]).push({hold:holdId,conn,tora:Math.round(tora),z})};
 return{node,edge,line,arc,entry}}
function buildAlpha(){
 const rw=RW[AP_ALPHA];if(!rw||rw.id!=='ALPHA')return false;
 const Cx=rw.x+rw.ts*600,Z0=rw.z,el=rw.el;NET.el[AP_ALPHA]=el;
 const W=d=>Cx+d,Zw=z=>Z0+z,B=mkB(AP_ALPHA,(d,z)=>[W(d),Zw(z)],el),node=B.node,edge=B.edge,line=B.line;
 const EW=[-1650,-1000,-575,575,1000,1650],EWN={'-1650':'K','-1000':'L','-575':'M','575':'N','1000':'P','1650':'Q'},CON=[-1650,-1000,-350,350,1000,1650];
 // 게이트 (기존 GS, ALPHA만)
 const gates=GS.filter(g=>g.i===AP_ALPHA),gJoin={150:[],'-150':[]},gInfo=[];
 for(const g of gates){const nx=g.x+g.ts*NG,dG=nx-Cx,dL=dG-g.ts*58,dJ=Math.sign(dL)*150,zc=g.zl;gJoin[dJ].push(zc+40,zc-40);gInfo.push({g,dG,dL,dJ,zc})}
 // 남북 유도로
 for(const sd of[1,-1]){
  line(sd>0?'A':'B',sd*490,'z',[-2050,2050,...EW,...CON]);
  line(sd>0?'C':'D',sd*300,'z',[-1760,-560,-1650,-1000,-575]);line(sd>0?'C':'D',sd*300,'z',[560,1760,575,1000,1650]);
  line(sd>0?'E':'F',sd*150,'z',[-1760,1760,...EW,...gJoin[sd*150]])}
 // 동서 유도로
 for(const z of EW)line(EWN[z],z,'d',[-490,-300,-150,150,300,490]);
 // 활주로 연결로 + 정지선 (기존 hold(U(sd*545)))
 const RW2a=RWA.find(r=>r.p===rw),nMain=RWY_NAME(rw),n2=RW2a?RWY_NAME(RW2a):null;
 CON.forEach((z,k)=>{for(const sd of[1,-1]){
  const nm=(sd>0?'R':'S')+(k+1),onRw2=sd<0,rwy=onRw2?RW2a:rw,inRw=rwy&&Math.abs(z)<rwy.len/2-20;
  const a=node(sd*490,z),h=node(sd*545,z,{type:'hold',holdShort:true,taxiwayName:nm}),r=node(sd*600,z,{type:'runway',taxiwayName:'RWY'});
  const why=inRw?null:'활주로 포장 없음 (활주로 2 길이 '+(rwy?rwy.len:0)+'m 밖)';
  edge(a,h,nm,{closed:!!why,why});const rn=onRw2?n2:nMain,rs=rn?rn.n+'/'+rn.s:'RWY';edge(h,r,nm,{direction:'oneway',runwayEntry:rs,closed:!!why,why});
  h.runwayEntry=rs;r.runwayEntry=rs;
  if(!why){const nm2=onRw2?n2:nMain;// 활주로 양 끝 중 진입 위치에서 남은 길이 (이륙 방향별)
   for(const north of[true,false])B.entry(north?nm2.n:nm2.s,h.id,nm,north?(z+rwy.len/2):(rwy.len/2-z),z)}}});
 // 게이트 진입로: 정지선 ← 직선(단방향, 들어가기만) ← 곡선 2개(양방향)
 for(const q of gInfo){const nm='GATE '+q.g.n,G=node(q.dG,q.zc,{type:'gate',taxiwayName:nm,gate:q.g.n}),L=node(q.dL,q.zc,{type:'lead',taxiwayName:nm});
  edge(L,G,nm,{direction:'oneway'});
  for(const e of[1,-1]){const J=node(q.dJ,q.zc+40*e),s=Math.sign(q.dJ-q.dL),cz=q.zc+40*e,pts=[];for(let i=0;i<=10;i++){const t=i/10*Math.PI/2;pts.push([W(q.dL+40*s*Math.sin(t)),Zw(cz-40*e*Math.cos(t))])}edge(L,J,nm,{pts})}}
 NET.aps.add(AP_ALPHA);NET.meta[AP_ALPHA]={layout:'ALPHA 전용 (바둑판 유도로망)'};return true}
// TURN 4: BRAVO~ECHO 공통 레이아웃 — 기존 RW.forEach 공항 생성 코드(평행 유도로·연결로·순환 유도로·게이트)의 실제 좌표
// 로컬 u: 활주로 중심 기준 측면 거리 (월드 x = rw.x + ts*u), z: 활주로 중심 기준 (월드 z = rw.z + z)
function buildGeneric(ap){
 const rw=RW[ap];if(!rw||rw.id==='ALPHA')return false;if(rw.tp==='incheon'||rw.g1){NET.why[ap]='incheon형 터미널 배치는 미분석';return false}
 const ts=rw.ts,el=rw.el,X=u=>rw.x+ts*u,Z=z=>rw.z+z;NET.el[ap]=el;
 const B=mkB(ap,(u,z)=>[X(u),Z(z)],el),node=B.node,edge=B.edge,line=B.line,arc=B.arc;
 const GZ=rw.gz,Z0=GZ[0]-90,Z1=GZ[GZ.length-1]+65,TZ=rw.tz||1700,TY=rw.tz||1400,C1=[-1650,-1000,-350,350,1000,1650],C2=[-1300,-650,650,1300],LZ=[Z0-10,Z1+30];
 const RW2a=RWA.find(r=>r.p===rw),eu=RW2a?RW2a.u:640,nMain=RWY_NAME(rw),n2=RW2a?RWY_NAME(RW2a):null;
 const gates=GS.filter(g=>g.i===ap);
 // 평행 유도로 A(u=110) · B(u=560)
 line('A',110,'z',[-TZ,TZ,...C1.flatMap(z=>[z-40,z+40]),...LZ.flatMap(z=>[z-30,z+30])]);
 line('B',560,'z',[-TY,TY,...C2.flatMap(z=>[z-30,z+30]),...LZ.flatMap(z=>[z-30,z+30])]);
 // 계류장 순환 유도로 K(북) · L(남) + 양 끝 곡선(기존 ar(140…)/ar(530…))
 LZ.forEach((zc,i)=>{const nm=i?'L':'K';line(nm,zc,'d',[140,260,320,530]);
  for(const d of[1,-1]){edge(node(140,zc),node(110,zc+30*d),nm,{pts:arc(140,zc+30*d,30,-90*d,-180*d)});edge(node(530,zc),node(560,zc+30*d),nm,{pts:arc(530,zc+30*d,30,-90*d,0)})}});
 // 중앙 유도로 M(u=290) + 양 끝 곡선, 게이트 합류점
 line('M',290,'z',[Z0+20,Z1,...gates.flatMap(g=>[g.zl-40,g.zl+40])]);
 for(const e of[1,-1]){edge(node(290,Z0+20),node(290+30*e,Z0-10),'M',{pts:arc(290+30*e,Z0+20,30,e>0?180:0,e>0?270:-90)});edge(node(290,Z1),node(290+30*e,Z1+30),'M',{pts:arc(290+30*e,Z1,30,e>0?180:0,90)})}
 // 활주로 1 연결로 R1~R6: 활주로(u=0) ← 정지선(u=54) ← 분기(u=70) → 곡선 2개 → A
 C1.forEach((z,k)=>{const nm='R'+(k+1),rs=nMain.n+'/'+nMain.s,h=node(54,z,{type:'hold',holdShort:true,taxiwayName:nm,runwayEntry:rs}),r=node(0,z,{type:'runway',taxiwayName:'RWY',runwayEntry:rs}),j=node(70,z,{taxiwayName:nm});
  edge(h,r,nm,{direction:'oneway',runwayEntry:rs});edge(j,h,nm);for(const d of[1,-1])edge(j,node(110,z+40*d),nm,{pts:arc(70,z+40*d,40,-90*d,0)});
  for(const north of[true,false])B.entry(north?nMain.n:nMain.s,h.id,nm,north?(z+rw.len/2):(rw.len/2-z),z)});
 // 활주로 2 연결로 S1~S4: 활주로2(u=eu) ← 정지선(u=596) ← 분기(u=590) → 곡선 2개 → B
 if(RW2a)C2.forEach((z,k)=>{const nm='S'+(k+1),rs=n2.n+'/'+n2.s,inRw=Math.abs(z)<RW2a.len/2-20,why=inRw?null:'활주로 포장 없음',
   h=node(596,z,{type:'hold',holdShort:true,taxiwayName:nm,runwayEntry:rs}),r=node(eu,z,{type:'runway',taxiwayName:'RWY',runwayEntry:rs}),j=node(590,z,{taxiwayName:nm});
  edge(h,r,nm,{direction:'oneway',runwayEntry:rs,closed:!!why,why});edge(j,h,nm,{closed:!!why,why});for(const d of[1,-1])edge(j,node(560,z+30*d),nm,{pts:arc(590,z+30*d,30,-90*d,-180*d)});
  if(!why)for(const north of[true,false])B.entry(north?n2.n:n2.s,h.id,nm,north?(z+RW2a.len/2):(RW2a.len/2-z),z)});
 // 게이트: 정지선(u=388) ← 직선(u=330, 단방향) ← 곡선(기존 ar(330,zc±40,40,…)) → M
 for(const g of gates){const nm='GATE '+g.n,zc=g.zl,G=node(388,zc,{type:'gate',taxiwayName:nm,gate:g.n}),Ld=node(330,zc,{type:'lead',taxiwayName:nm});
  edge(Ld,G,nm,{direction:'oneway'});for(const d of[1,-1])edge(Ld,node(290,zc+40*d),nm,{pts:arc(330,zc+40*d,40,d>0?270:90,180)})}
 NET.aps.add(ap);NET.meta[ap]={layout:'공통 레이아웃 ('+rw.tp+'형, 게이트 '+gates.length+')'};return true}
function buildAll(){let n=0;if(buildAlpha())n++;for(let i=0;i<RW.length;i++)if(i!==AP_ALPHA&&safe(()=>buildGeneric(i)))n++;
 for(const k in NET.entries)NET.entries[k].sort((p,q)=>q.tora-p.tora);NET.ready=n>0;
 // 경사 활주로(ARW)는 연결 유도로가 활주로를 가로지르거나(ALPHA) 유도로망 밖(u=1090)에서 시작해 미지원
 return n}
// 활주로 이름 (Turn 1의 도색 규칙과 동일)
function RWY_NAME(r){const main=!r.p,ts=main?r.ts:r.p.ts,L=main?(ts>0?'L':'R'):(ts>0?'R':'L'),R=L=='L'?'R':'L';return{n:'36'+L,s:'18'+R}}

/* ---------------- TaxiwayRouter ---------------- */
const V2=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return[x/l,z/l]};
function edgePts(e,fromId){return e.from===fromId?e.pts:e.pts.slice().reverse()}
function other(e,id){return e.from===id?e.to:e.from}
const TaxiwayRouter={
 supported(ap){return NET.ready&&NET.aps.has(ap)},
 span(){return safe(()=>{const T=ACT[ACI>>1]||ACT[0];return 18*T.s*((T.spec&&T.spec.ws)||1)})||32},
 setOccupied(edgeId,on){const e=TAXI_EDGES.find(q=>q.id===edgeId);if(e)e.occupied=!!on;return!!e},
 setClosed(edgeId,on,why){const e=TAXI_EDGES.find(q=>q.id===edgeId);if(!e)return false;e.closed=!!on;if(on)NET.closedWhy[e.id]=why||'closed';else delete NET.closedWhy[e.id];return true},
 usable(e,fromId,o){if(e.closed||e.occupied)return false;if(e.direction==='oneway'&&e.from!==fromId)return false;
  if(e.runwayEntry&&!o.allowRunway)return false;const r=e.aircraftRestriction;if(r&&r.maxSpan&&this.span()>r.maxSpan)return false;return true},
 // 현재 위치를 가장 가까운 유도로 구간에 투영
 snap(x,z,maxD,ap){let best=null;for(const e of TAXI_EDGES){if(e.closed||e.runwayEntry||(ap!=null&&e.ap!==ap))continue;const p=e.pts;let acc=0;
   for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L2)),px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(x-px,z-pz),L=Math.sqrt(L2);
    if(d<(best?best.d:maxD))best={e,d,i,t,s:acc+L*t,px,pz,dir:[dx/L,dz/L]};acc+=L}}return best},
 // Dijkstra (상태 = 노드 + 진입 방향): 유턴 금지, 급회전 비용, 일방통행/폐쇄/점유/기체 제한/활주로 진입 반영
 route(o){if(!NET.ready)return{ok:false,code:'NO_NETWORK',message:'유도로 네트워크 없음'};
  const goal=new Set(o.goals||[]);if(!goal.size)return{ok:false,code:'NO_TARGET',message:'목적지 없음'};
  const sn=this.snap(o.x,o.z,o.maxSnap||45,o.ap);if(!sn)return{ok:false,code:'OFF_NETWORK',message:'항공기가 유도로 위에 있지 않음 (45m 이내 유도로 없음)'};
  const e0=sn.e,hd=o.heading;const D=new Map(),PREV=new Map(),heap=[];
  const push=(k,c)=>{heap.push([c,k]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
  const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<heap.length&&heap[a][0]<heap[m][0])m=a;if(b<heap.length&&heap[b][0]<heap[m][0])m=b;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return t};
  // 시작: 투영점에서 구간 양 끝으로 (항공기 뒤쪽 방향은 금지: 후진 불가)
  const total=e0.distance;
  for(const[toId,cost,dirSign]of[[e0.to,total-sn.s,1],[e0.from,sn.s,-1]]){
   if(e0.direction==='oneway'&&dirSign<0)continue;const dv=[sn.dir[0]*dirSign,sn.dir[1]*dirSign];
   if(hd&&dv[0]*hd[0]+dv[1]*hd[1]<-.35)continue;const k=toId+'|'+e0.id;D.set(k,cost);PREV.set(k,null);push(k,cost)}
  let found=null;
  while(heap.length){const[c,k]=pop();if(c>D.get(k))continue;const[nid,eid]=k.split('|');if(goal.has(nid)){found=k;break}
   const ein=TAXI_EDGES[+eid.slice(1)],pin=edgePts(ein,other(ein,nid)),din=V2(pin[pin.length-2],pin[pin.length-1]);
   for(const e of ADJ[nid]||[]){if(e===ein)continue;if(!this.usable(e,nid,{allowRunway:goal.has(other(e,nid))&&o.allowRunway}))continue;
    const p=edgePts(e,nid),dout=V2(p[0],p[1]),cos=din[0]*dout[0]+din[1]*dout[1];if(cos<-.5)continue; // 120° 이상 꺾기 금지
    const nk=other(e,nid)+'|'+e.id,nc=c+e.distance+(cos<.7?25:0)+(o.avoid&&o.avoid.has(e.id)?400:0);
    if(nc<(D.has(nk)?D.get(nk):1e18)){D.set(nk,nc);PREV.set(nk,k);push(nk,nc)}}}
  if(!found)return{ok:false,code:'NO_ROUTE',message:'연결된 유도로 경로 없음 (폐쇄·일방통행·점유·제한 조건)'};
  // 경로 복원
  const chain=[];for(let k=found;k;k=PREV.get(k))chain.unshift(k);
  const edges=chain.map(k=>{const[nid,eid]=k.split('|');const e=TAXI_EDGES[+eid.slice(1)];return{e,to:nid,from:other(e,nid)}});
  const pts=[[o.x,o.z],[sn.px,sn.pz]];const first=edges[0];
  {const p=first.e.pts,fwd=first.to===first.e.to;if(fwd){for(let i=sn.i+1;i<p.length;i++)pts.push(p[i])}else{for(let i=sn.i;i>=0;i--)pts.push(p[i])}}
  const marks=[];
  for(let j=1;j<edges.length;j++){const q=edges[j],p=edgePts(q.e,q.from);marks.push({node:q.from,idx:pts.length-1});for(let i=1;i<p.length;i++)pts.push(p[i])}
  const R=this.finish(pts,edges,marks,o);R.snapDist=sn.d;return R},
 finish(pts,edges,marks,o){
  // 누적 거리
  const cs=[0];for(let i=1;i<pts.length;i++)cs.push(cs[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  // 회전 지점 + 경유 유도로
  const via=[],turns=[];const nm=e=>e.taxiwayName;let cur=null;
  edges.forEach((q,j)=>{const n=nm(q.e);if(n&&n!==cur&&!n.startsWith('GATE')){via.push(n);cur=n}else if(n&&n.startsWith('GATE')&&n!==cur){cur=n}});
  for(let j=1;j<edges.length;j++){const a=edges[j-1],b=edges[j],pa=edgePts(a.e,a.from),pb=edgePts(b.e,b.from),d1=V2(pa[pa.length-2],pa[pa.length-1]),d2=V2(pb[0],pb[1]);
   const cross=d1[0]*d2[1]-d1[1]*d2[0],dot=d1[0]*d2[0]+d1[1]*d2[1],ang=Math.atan2(cross,dot)*57.3,mk=marks[j-1];
   if(nm(a.e)!==nm(b.e)||Math.abs(ang)>35){if(Math.abs(ang)<12&&nm(a.e)===nm(b.e))continue;
    turns.push({s:cs[mk.idx],x:pts[mk.idx][0],z:pts[mk.idx][1],node:b.from,dir:Math.abs(ang)<12?'STRAIGHT':ang>0?'RIGHT':'LEFT',ang:Math.round(ang),onto:nm(b.e)})}}
  const last=edges[edges.length-1],endN=NODE[last.to];
  const holds=[];if(endN.holdShort)holds.push({s:cs[cs.length-1],x:endN.x,z:endN.z,runway:o.runway||endN.runwayEntry,node:endN.id});
  return{ok:true,ap:endN.ap,el:NET.el[endN.ap]||0,points:pts,cum:cs,length:cs[cs.length-1],edges:edges.map(q=>({id:q.e.id,from:q.from,to:q.to,name:q.e.taxiwayName})),via,turns,holds,end:endN.id,endType:endN.type,runway:o.runway||null,gate:endN.gate||null,
   validated:this.validate(edges)}},
 // 경로 유효성 재검사 (연결성·폐쇄·일방통행·활주로 진입)
 validate(edges){for(let j=0;j<edges.length;j++){const q=edges[j];if(q.e.closed)return'closed '+q.e.id;if(q.e.occupied)return'occupied '+q.e.id;if(q.e.direction==='oneway'&&q.e.from!==q.from)return'oneway '+q.e.id;if(q.e.runwayEntry)return'runway entry '+q.e.id;
   if(j&&edges[j-1].to!==q.from)return'disconnected '+q.e.id}return true},
 // 이륙 활주로 → 정지선 노드 (기본: 활주로 전체 길이를 쓰는 연결로)
 holdFor(rwyName,ap){const L=NET.entries[(ap==null?AP_ALPHA:ap)+':'+rwyName];return L&&L.length?L:null},
 gateNode(gn,ap){const n=TAXI_NODES.find(q=>q.type==='gate'&&q.gate===gn&&(ap==null||q.ap===ap));return n||null}};

/* ---------------- TaxiwayRenderer ---------------- */
const TaxiwayRenderer={grp:null,mats:null,parts:[],geoA:null,geoB:null,nQ:0,pos:null,step:3,
 init(){if(this.grp)return;const M=(c,op)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8,side:THREE.DoubleSide});
  this.mats={go:M(0x22e06b,.92),past:M(0x7b8794,.32),turn:M(0xffd400,.95),stop:M(0xff3030,.95),ac:M(0x22d3ee,.9)};
  this.grp=new THREE.Group();this.grp.name='ATC_TAXI_ROUTE';this.grp.renderOrder=3;S.add(this.grp);
  // 재사용 오브젝트: 다음 회전 지점(노랑) · 항공기 위치(청록)
  this.turnM=new THREE.Mesh(new THREE.RingGeometry(5.5,8,32).rotateX(-Math.PI/2),this.mats.turn);this.turnM.visible=false;
  const ch=new THREE.Shape();ch.moveTo(0,-4);ch.lineTo(3.2,1.6);ch.lineTo(1.6,1.6);ch.lineTo(0,-1.2);ch.lineTo(-1.6,1.6);ch.lineTo(-3.2,1.6);ch.closePath();
  this.turnA=new THREE.Mesh(new THREE.ShapeGeometry(ch).rotateX(-Math.PI/2),this.mats.turn);this.turnA.visible=false;
  this.acM=new THREE.Mesh(new THREE.RingGeometry(3.2,4.4,28).rotateX(-Math.PI/2),this.mats.ac);this.acM.visible=false;
  this.grp.add(this.turnM,this.turnA,this.acM)},
 clear(){if(!this.grp)return;for(const o of this.parts){this.grp.remove(o);if(o.geometry&&!o.userData.shared)o.geometry.dispose()}this.parts=[];this.geoA=this.geoB=null;this.nQ=0;
  this.turnM.visible=this.turnA.visible=this.acM.visible=false},
 // 경로를 3m 간격으로 재표본화 → 리본 2개(남은/지난 경로). 진행 갱신은 drawRange만 바꾼다 (재할당 없음)
 show(route){this.init();this.clear();this.el=route.el||0;const y=this.el+.32,W=1.6,P=route.points,cs=route.cum,L=route.length,n=Math.max(2,Math.ceil(L/this.step)+1);
  const at=s=>{let i=1;while(i<cs.length-1&&cs[i]<s)i++;const a=P[i-1],b=P[i],t=(s-cs[i-1])/((cs[i]-cs[i-1])||1);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
  const S2=[];for(let k=0;k<n;k++)S2.push(at(Math.min(L,k*L/(n-1))));this.samp=S2;this.sL=L;
  const v=new Float32Array((n-1)*18);for(let k=0;k<n-1;k++){const a=S2[k],b=S2[k+1],d=V2(a,b),nx=-d[1]*W,nz=d[0]*W,q=[[a[0]+nx,a[1]+nz],[a[0]-nx,a[1]-nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz]];let o=k*18;for(const j of[0,1,2,1,3,2]){v[o++]=q[j][0];v[o++]=y;v[o++]=q[j][1]}}
  const mk=(m)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(v,3));g.computeBoundingSphere();const o=new THREE.Mesh(g,m);o.frustumCulled=true;o.renderOrder=3;this.grp.add(o);this.parts.push(o);return g};
  this.geoA=mk(this.mats.go);this.geoB=mk(this.mats.past);this.nQ=n-1;
  // 정지선(빨강): 경로 끝 정지선 + 그 너머 활주로 진입 금지 표시
  for(const h of route.holds){const i=Math.max(0,P.length-2),d=V2(P[i],P[i+1]),bar=new THREE.Mesh(new THREE.PlaneGeometry(26,2.4).rotateX(-Math.PI/2),this.mats.stop);bar.position.set(h.x,y+.02,h.z);bar.rotation.y=Math.atan2(d[0],d[1]);this.grp.add(bar);this.parts.push(bar);
   const nr=new THREE.Mesh(new THREE.RingGeometry(6,7.6,32).rotateX(-Math.PI/2),this.mats.stop),xb=new THREE.Mesh(new THREE.PlaneGeometry(12,1.6).rotateX(-Math.PI/2),this.mats.stop),xb2=xb.clone();xb2.userData.shared=1;
   const fx=h.x+d[0]*22,fz=h.z+d[1]*22;for(const o of[nr,xb,xb2]){o.position.set(fx,y+.02,fz);this.grp.add(o);this.parts.push(o)}xb.rotation.y=Math.PI/4;xb2.rotation.y=-Math.PI/4}
  this.progress(0)},
 progress(s){if(!this.geoA)return;const k=Math.max(0,Math.min(this.nQ,Math.floor(s/(this.sL/this.nQ))));this.geoB.setDrawRange(0,k*6);this.geoA.setDrawRange(k*6,(this.nQ-k)*6)},
 turn(t){if(!this.grp)return;if(!t){this.turnM.visible=this.turnA.visible=false;return}const y=(this.el||0)+.36;this.turnM.position.set(t.x,y,t.z);this.turnM.visible=true;
  this.turnA.position.set(t.x,y+.01,t.z);this.turnA.rotation.y=Math.atan2(t.out[0],t.out[1]);this.turnA.visible=true},
 ac(x,z,on){if(!this.acM)return;this.acM.visible=!!on;if(on)this.acM.position.set(x,(this.el||0)+.38,z)},
 dispose(){this.clear();if(!this.grp)return;S.remove(this.grp);for(const o of[this.turnM,this.turnA,this.acM])o.geometry.dispose();for(const k in this.mats)this.mats[k].dispose();this.grp=null}};

/* ---------------- TaxiGuide: 허가된 경로 진행 추적 · 회전/정지 안내 · 이탈 감지 ---------------- */
const A=ATCManager,T=ATCData;
const TaxiGuide={route:null,s:0,lat:0,idx:0,off:false,offT:0,next:null,said:new Set(),lastT:0,stopped:false,passed:false,
 noseXZ(){const p=P.position,f=new THREE.Vector3(0,0,-1).applyQuaternion(P.quaternion);f.y=0;f.normalize();const k=safe(()=>gpf().ng)||13;return{x:p.x+f.x*k,z:p.z+f.z*k,h:[f.x,f.z]}},
 // ATC 연동: 택싱 허가 전에 경로 계산 (허가 전에는 표시하지 않음)
 plan(kind,runwayName,gateName){if(!TaxiwayRouter.supported(T.airport))return{ok:false,code:'UNSUPPORTED',message:(RW[T.airport]||{}).sn+' 공항은 유도로 데이터 미지원'+(NET.why[T.airport]?' ('+NET.why[T.airport]+')':'')};
  const n=this.noseXZ();let goals=[],holdInfo=null;
  const ap=T.airport;if(kind==='DEP'){const L=TaxiwayRouter.holdFor(runwayName,ap);if(!L)return{ok:false,code:'NO_RUNWAY',message:'활주로 '+runwayName+' 진입 정지선 없음'};holdInfo=L[0];goals=[L[0].hold]}
  else{const g=gateName&&TaxiwayRouter.gateNode(gateName,ap);if(!g)return{ok:false,code:'NO_GATE',message:'게이트 '+gateName+' 데이터 없음'};goals=[g.id]}
  let r=TaxiwayRouter.route({x:n.x,z:n.z,heading:n.h,goals,runway:runwayName,ap});
  // 전체 길이 연결로가 막혔으면 다른 연결로(교차 이륙) 시도
  if(!r.ok&&kind==='DEP'){for(const alt of TaxiwayRouter.holdFor(runwayName,ap).slice(1)){const r2=TaxiwayRouter.route({x:n.x,z:n.z,heading:n.h,goals:[alt.hold],runway:runwayName,ap});if(r2.ok){r=r2;holdInfo=alt;break}}}
  if(r.ok){if(r.validated!==true)return{ok:false,code:'INVALID',message:'경로 검증 실패: '+r.validated};r.kind=kind;r.entry=holdInfo;}
  return r},
 phrase(r){if(!r||!r.ok)return'';const ec=r.entry&&r.entry.conn,via=r.via.filter(v=>v!=='RWY'&&v!==ec);return via.length?' via '+via.join(', '):''},
 // 허가(복창) 후에만 호출 → 3D 표시
 activate(r){this.route=r;this.s=0;this.idx=0;this.off=false;this.offT=0;this.said.clear();this.stopped=false;this.passed=false;this.lastT=0;TaxiwayRenderer.show(r);this.update(true);A.emit('taxiRoute',{route:r})},
 clear(why){if(!this.route&&!TaxiwayRenderer.geoA)return;this.route=null;this.next=null;TaxiwayRenderer.clear();UIX.render();if(why)A.sys('택싱 경로 표시 해제 — '+why)},
 frame(){if(!this.route)return;if(!AC_OK())return;const n=this.noseXZ();TaxiwayRenderer.ac(n.x,n.z,true);const t=performance.now();if(t-this.lastT>100){this.lastT=t;safe(()=>this.update(false))}},
 update(force){const r=this.route;if(!r)return;if(st.air||st.dead){this.clear(st.air?'이륙':'비행 종료');return}
  const n=this.noseXZ(),P2=r.points,cs=r.cum;let best=1e9,bi=this.idx,bs=this.s;
  const i0=Math.max(0,this.idx-6),i1=Math.min(P2.length-2,this.idx+40);
  for(let i=i0;i<=i1;i++){const a=P2[i],b=P2[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((n.x-a[0])*dx+(n.z-a[1])*dz)/L2)),d=Math.hypot(n.x-a[0]-dx*t,n.z-a[1]-dz*t);if(d<best-.01){best=d;bi=i;bs=cs[i]+Math.sqrt(L2)*t}}
  if(best>60)for(let i=0;i<P2.length-1;i++){const a=P2[i],b=P2[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((n.x-a[0])*dx+(n.z-a[1])*dz)/L2)),d=Math.hypot(n.x-a[0]-dx*t,n.z-a[1]-dz*t);if(d<best){best=d;bi=i;bs=cs[i]+Math.sqrt(L2)*t}}
  if(bi===P2.length-2){const a=P2[bi],b=P2[bi+1],d=V2(a,b),ex=(n.x-b[0])*d[0]+(n.z-b[1])*d[1];if(ex>0){bs=cs[cs.length-1]+ex;best=Math.abs((n.x-b[0])*-d[1]+(n.z-b[1])*d[0])}} // 경로 끝(정지선) 너머 진행
  this.idx=bi;this.lat=best;if(bs>this.s||best<20)this.s=Math.max(this.s,bs);
  TaxiwayRenderer.progress(this.s);
  const gs=Math.hypot(st.v.x,st.v.z);
  // 경로 이탈 (유도로 폭 24m + 여유): 1.5초 이상 지속 시 경고
  if(best>22&&!st.pb){if(!this.offT)this.offT=performance.now();if(!this.off&&performance.now()-this.offT>1500){this.off=true;A.warn('택싱 경로 이탈 ('+Math.round(best)+'m) — 경로 재지정 요청 필요');A.emit('taxiOffRoute',{lat:best})}}
  else{this.offT=0;if(this.off&&best<12){this.off=false;A.sys('경로 복귀')}}
  // 다음 회전 지점
  const nx=r.turns.find(q=>q.s>this.s+4)||null;
  if(nx!==this.next){this.next=nx;if(nx){const i=r.points.findIndex(p=>p[0]===nx.x&&p[1]===nx.z),o=i>=0&&i<r.points.length-1?V2(r.points[i],r.points[i+1]):[0,1];nx.out=o}TaxiwayRenderer.turn(nx)}
  if(nx){const d=nx.s-this.s;if(d<160&&!this.said.has('t'+nx.s)){this.said.add('t'+nx.s);const tx=(nx.dir==='LEFT'?'좌회전':nx.dir==='RIGHT'?'우회전':'직진')+' → '+nx.onto;safe(()=>toast('택싱: '+Math.round(d)+'m 앞 '+tx,'g'));A.emit('taxiTurn',{turn:nx,dist:d})}}
  // 정지선
  const h=r.holds[0];if(h){const d=h.s-this.s;
   if(d<120&&!this.said.has('h1')){this.said.add('h1');safe(()=>toast('정지선 접근 — 활주로 '+h.runway+' 앞에서 정지 (HOLD SHORT)','w'))}
   if(d<6&&d>-3&&gs<.6&&!this.stopped){this.stopped=true;A.sys('정지선 정지 확인 — HOLD SHORT RWY '+h.runway);A.emit('taxiHoldShort',{hold:h})}
   if(d<-6&&!this.passed&&!(T.state==='TAKEOFF_CLEARED')){this.passed=true;A.warn('정지선 통과! 허가 없이 활주로 '+h.runway+' 접근 — 즉시 정지')}}
  else if(r.endType==='gate'&&r.length-this.s<8&&!this.said.has('g')){this.said.add('g');A.sys('게이트 '+r.gate+' 진입로 도착')}
  UIX.render()}};
const AC_OK=()=>typeof st!=='undefined'&&st&&typeof P!=='undefined'&&P&&!(typeof inMenu!=='undefined'&&inMenu);

/* ---------------- ATC 연동 (Turn 1 ATCManager 확장, 기존 흐름 유지) ---------------- */
// 1) TAXI/TAXI_IN 응답 시 경로 계산 → 유효하면 VIA가 들어간 허가, 경로가 없으면 거부 (임의 경로 생성 안 함)
const _respond=A.respond.bind(A);
A.respond=function(type,prev,r){
 if((type==='TAXI'||type==='TAXI_IN'||type==='TAXI_REVISE')&&TaxiwayRouter.supported(T.airport)){
  const again=ATCLogic.check(type==='TAXI_REVISE'?'TAXI_REVISE':type,prev);if(!again.ok&&again.reason!=='standby'){if(T.state.endsWith('_REQUESTED'))ATCLogic.forceState(prev);A.atc(again.atc||'Unable.');return}
  let rw=null,gate=null,res;
  if(type==='TAXI_IN'){const g=safe(()=>tgGate());gate=g&&g.i===T.airport?g.n:null;if(!gate){const free=TAXI_NODES.filter(q=>q.type==='gate'&&q.ap===T.airport);gate=free.length?free[0].gate:null}res=TaxiGuide.plan('ARR',null,gate)}
  else{rw=type==='TAXI_REVISE'&&T.clearance&&T.clearance.runway?T.clearance.runway:RWY_DEP();res=TaxiGuide.plan('DEP',rw)}
  if(!res.ok){if(type==='TAXI')ATCLogic.forceState(prev);A.atc('unable taxi clearance, '+(res.code==='OFF_NETWORK'?'say position, you are not on a taxiway.':'no valid taxi route.'));A.sys('경로 계산 실패: '+res.code+' — '+res.message);return}
  const via=TaxiGuide.phrase(res),ent=res.entry;
  if(type==='TAXI_IN')T.pending={type,next:'GROUND',gate,route:res,text:'taxi to gate '+gate+via+'.',rb:'Taxi to gate '+gate+via};
  else T.pending={type:type==='TAXI_REVISE'?'TAXI_REVISE':'TAXI',next:type==='TAXI'?'TAXI_CLEARED':null,runway:rw,route:res,text:(type==='TAXI_REVISE'?'new route, ':'')+'taxi to holding point '+ent.conn+' runway '+rw+via+'. Hold short of runway '+rw+'.',rb:'Taxi to holding point '+ent.conn+' runway '+rw+via+', hold short runway '+rw};
  T.pending.station=T.station;T.pending.t=Date.now();A.atc(T.pending.text);A.emit('clearance',{pending:T.pending});return}
 if(type==='TAXI_REVISE'){A.atc('unable route revision, taxiway data not available at this airport.');return}
 return _respond(type,prev,r)};
function RWY_DEP(){const a=RW[T.airport],b=RW[st.tgt==null?CFG.dst:st.tgt];if(window.ATCRunway&&window.WX)return ATCRunway.departure(T.airport,st.tgt==null?CFG.dst:st.tgt).name;const north=!b||b===a?true:(b.z<a.z);return RWY_NAME(a)[north?'n':'s']}
// 2) 복창 후에만 경로 표시 (허가되지 않은 경로는 표시하지 않음). 재지정 시 기존 경로 교체
const _readback=A.readback.bind(A);
A.readback=function(tx){const c=T.pending;const res=_readback(tx);if(res&&res.ok&&c&&c.route){TaxiGuide.activate(c.route);if(T.clearance)T.clearance.route=c.route;
 if(c.type==='TAXI_REVISE')A.sys('택싱 경로 교체 완료');A.sys('경로 표시: '+(c.route.via.join(' → ')||'—')+' · '+Math.round(c.route.length)+'m')}return res};
// 3) 경로 재지정 요청 (택싱 중) — GROUND 담당
ATCController.HANDLES.GROUND.push('TAXI_REVISE');A.controllers.GROUND.handles=ATCController.HANDLES.GROUND;
const _check=ATCLogic.check.bind(ATCLogic);
ATCLogic.check=function(type,sOv){if(type!=='TAXI_REVISE')return _check(type,sOv);const b=_check('FREQ_CHANGE');if(!T.on||!AC_OK())return{ok:0,reason:'off'};
 if(ATCLogic.connection()!=='OK')return{ok:0,reason:'no response',silent:1};if(T.busy)return{ok:0,reason:'standby',atc:'Station calling, standby.'};
 if(T.station!=='GROUND')return{ok:0,atc:'Contact ground for taxi instructions.'};const s=sOv||T.state;if(!['TAXI_CLEARED','TAXIING'].includes(s))return{ok:0,atc:'Unable route revision in current phase.'};if(st.air)return{ok:0,atc:'Unable.'};return{ok:1}};
const _acts=ATCLogic.actions.bind(ATCLogic);
ATCLogic.actions=function(){const L=_acts();if(T.on&&T.station==='GROUND'&&['TAXI_CLEARED','TAXIING'].includes(T.state)&&AC_OK()&&!st.air)L.splice(T.pending?1:0,0,{type:'TAXI_REVISE',label:'Request taxi route revision',rb:TaxiGuide.off?1:0});return L};
PILOT_SAY_EXT();function PILOT_SAY_EXT(){const _req=A.request.bind(A);A.request=function(type,opt){if(type==='TAXI_REVISE'&&!(opt&&opt.text)&&T.on&&ATCLogic.connection()==='OK'&&!T.busy)A.pilot('Request taxi route revision');return _req(type,opt)}}
// 4) 관제/비행 상태 변화에 맞춰 경로 정리
A.on('state',d=>{if(['AIRBORNE','PARKED','TAKEOFF_CLEARED'].includes(d.state)&&TaxiGuide.route&&d.state!=='TAKEOFF_CLEARED')TaxiGuide.clear(d.state==='PARKED'?'주기':'이륙')});
A.on('power',d=>{if(!d.on)TaxiGuide.clear('ATC OFF')});
const _sync=A.sync.bind(A);A.sync=function(f){const was=A._st;_sync(f);if(A._st!==was)TaxiGuide.clear()};

/* ---------------- 패널 표시 (ATC 패널 안에 한 블록) ---------------- */
const UIX={el:null,_k:'',
 init(){const nt=document.getElementById('atcNt');if(!nt)return;const d=document.createElement('div');d.id='atcTx';nt.parentNode.insertBefore(d,nt);this.el=d},
 render(){if(!this.el)return;const r=TaxiGuide.route;
  const sup=TaxiwayRouter.supported(T.airport),k=r?[Math.round(TaxiGuide.s/5),TaxiGuide.off,TaxiGuide.next&&TaxiGuide.next.s,TaxiGuide.stopped].join():'x'+sup+T.on+T.airport;if(k===this._k)return;this._k=k;
  if(!T.on){this.el.className='';return}
  if(!r){if(!sup&&!AC_OK()){this.el.className='';return}this.el.className=sup?'':'show';this.el.innerHTML=sup?'':'<span class="tw">유도로 안내: '+((RW[T.airport]||{}).sn||'')+' 미지원'+(NET.why[T.airport]?' — '+NET.why[T.airport]:'')+'</span>';return}
  const left=Math.max(0,r.length-TaxiGuide.s),nx=TaxiGuide.next,h=r.holds[0];
  let s='<b>TAXI</b> '+(r.via.join(' → ')||'—')+(h?' · <span class="tr">HOLD SHORT '+h.runway+'</span>':r.gate?' · GATE '+r.gate:'')+'<br>';
  s+=nx?'<span class="ty">다음: '+(nx.dir==='LEFT'?ATCIcon('left')+' 좌회전':nx.dir==='RIGHT'?ATCIcon('right')+' 우회전':ATCIcon('straight')+' 직진')+' → '+nx.onto+' · '+Math.max(0,Math.round(nx.s-TaxiGuide.s))+'m</span>':h?'<span class="tr">정지선까지 '+Math.round(left)+'m</span>':'목적지까지 '+Math.round(left)+'m';
  s+=' · 남은 '+(left>=1000?(left/1000).toFixed(2)+'km':Math.round(left)+'m');
  if(TaxiGuide.off)s+='<br><span class="tw">'+ATCIcon('warn')+' 경로 이탈 '+Math.round(TaxiGuide.lat)+'m — Request taxi route revision</span>';
  if(TaxiGuide.stopped)s+='<br><span class="tr">'+ATCIcon('stop')+' HOLD SHORT — TOWER 교신 대기</span>';
  this.el.className='show';this.el.innerHTML=s}};

/* ---------------- 초기화 ---------------- */
const ok=safe(buildAll);
window.TAXI_NODES=TAXI_NODES;window.TAXI_EDGES=TAXI_EDGES;window.TaxiwayRouter=TaxiwayRouter;window.TaxiwayRenderer=TaxiwayRenderer;window.TaxiGuide=TaxiGuide;window.TAXI_NET=NET;window.TAXI_INT={mkB,ADJ,NODE,RWY_NAME};
UIX.init();A.on('state',()=>UIX.render());
console.info('[TAXI] networks',ok?[...NET.aps].map(i=>RW[i].sn).join(',')+' · '+TAXI_NODES.length+' nodes / '+TAXI_EDGES.length+' edges':'FAILED');
})();

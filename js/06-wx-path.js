/* ===================== AI ATC (TURN 5) =====================
 독립 모듈 — 기존 코드는 아래 훅으로만 연결:
  · step(): 바람 벡터를 WX.vec() 로 공급 (WX 없으면 기존 고정 서풍 그대로)
  · loop(): 풍향계 방향 WX.sockYaw()
  · 오토파일럿 선회: FlightPath.ff() 경사 피드포워드 + FlightPath.wcaAppr() ILS 편류 보정
  · routeSet / lnav / ringU 를 감싸서(래핑) 경로 평활화 — 원래 함수는 그대로 호출
 기상 값은 모두 시뮬레이터가 생성한 가상 데이터 (실제 기상 아님).
============================================================== */
(function(){'use strict';
const safe=(f,d)=>{try{return f()}catch(e){console.error('[ATC5]',e);return d}};
if(!window.ATCManager||!window.ATCData)return;
const A=ATCManager,T=ATCData,L=ATCLogic,RWYo=window.ATCRunway,D2R=Math.PI/180,R2D=180/Math.PI;
const wrap360=h=>((h%360)+360)%360,dAng=(a,b)=>((a-b+540)%360)-180;
const hash=(s)=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)/4294967296};
const SEEDK=(typeof SEED!=='undefined'?SEED:0);

/* ============================ 1) 기상 시스템 (WX) ============================ */
const MODES=['auto','calm','light','strong','cross'],MODE_KO={auto:'자동',calm:'무풍',light:'약풍',strong:'강풍',cross:'강한 측풍'};
const WX={
 mode:(()=>{try{const m=localStorage.getItem('sim_wx_mode');return MODES.includes(m)?m:'auto'}catch(e){return'auto'}})(),
 mx:0,mz:0,      // 마지막 물리 스텝의 평균 바람(경계층 감쇠 적용, m/s, 바람이 불어가는 방향)
 reqRwy:null,lastDep:null,ko:new Map(),
 setMode(m){this.mode=MODES.includes(m)?m:'auto';try{localStorage.setItem('sim_wx_mode',this.mode)}catch(e){}this._c={};T.viewRev=(T.viewRev|0)+1;
  toast('바람: '+MODE_KO[this.mode]+' — '+this.phraseKo(this.surface(T.airport)),'g');safe(()=>{if(typeof routeSet==='function'&&st&&NPL.length)routeSet()})},
 cycle(){this.setMode(MODES[(MODES.indexOf(this.mode)+1)%MODES.length])},
 t(){return performance.now()/1000},
 // 공항 지상풍 (from 방위, kt, 돌풍 kt) — 시드 기반, 천천히 변화
 _c:{},
 surface(ap){ap=ap==null?0:ap;const tb=Math.floor(this.t()*2),ck=this._c[ap];if(ck&&ck.tb===tb)return ck.v;const v=this._surf(ap);this._c[ap]={tb,v};return v},
 _surf(ap){const r=RW[ap]||RW[0],k=SEEDK+':'+ap,t=this.t(),m=this.mode;
  const base=200+hash(SEEDK+'wd')*140,loc=(hash(k+'d')-.5)*30;
  let dir,kt,g=0;
  if(m==='calm'){dir=base;kt=0}
  else if(m==='light'){dir=base+loc;kt=8}
  else if(m==='strong'){dir=base+loc+8*Math.sin(t/500);kt=24+2*Math.sin(t/170);g=34}
  else if(m==='cross'){dir=(hash(SEEDK+'xc')<.5?270:90)+loc*.3;kt=22;g=28}
  else{dir=base+loc+18*Math.sin(t/700+hash(k)*6);kt=Math.max(0,(4+hash(SEEDK+'ws')*10)*(.85+hash(k+'s')*.3)+3*Math.sin(t/430+1));const gu=hash(k+'g')>.55&&kt>8;g=gu?Math.round(kt+6+3*Math.sin(t/90)):0}
  kt=Math.max(0,kt);return{dir:wrap360(dir),kt,gust:g>kt+4?g:0,ap,el:r.el}},
 // 위치별 바람: 공항 지상풍을 거리 가중 보간 + 고도 증가(풍속↑ · 우편향)
 at(x,y,z){let sx=0,sz=0,sw=0,gs=0;for(let i=0;i<RW.length;i++){const r=RW[i],s=this.surface(i),d=Math.hypot(x-r.x,z-r.z),w=1/(d*d+4e6);
   sx+=w*-Math.sin(s.dir*D2R)*s.kt;sz+=w*Math.cos(s.dir*D2R)*s.kt;sw+=w;gs+=w*(s.gust?s.gust-s.kt:0)}
  sx/=sw;sz/=sw;gs/=sw;const h=Math.max(0,y),f=1+1.3*Math.min(h,4000)/4000,vr=25*Math.min(h,3000)/3000*D2R,c=Math.cos(vr),s2=Math.sin(vr);
  // 우편향(veer): 바람 방향이 고도와 함께 시계 방향으로 회전
  const rx=sx*c-sz*s2,rz=sx*s2+sz*c,K=.5144*f;return{x:rx*K,z:rz*K,gust:gs*.5144}},
 // 물리 스텝용 (기존 경계층 감쇠 wk 그대로 사용 → 지상 조작·착지 동작 변화 없음)
 vec(out,p,tn,agl,wk){const w=this.at(p.x,p.y,p.z),gf=1+Math.min(1.5,(w.gust||0)/6);
  this.mx=w.x*wk;this.mz=w.z*wk;
  return out.set(w.x+(Math.sin(tn*.7)*1.5+Math.sin(tn*2.3))*gf,Math.sin(tn*1.9)*.8*gf,w.z+Math.sin(tn*1.1)*gf).multiplyScalar(wk)},
 sockYaw(q){const t=this.t();if(q._wt&&t-q._wt<1)return q._wy;q._wt=t;const p=q.g.position,w=this.at(p.x,0,p.z),s=Math.hypot(w.x,w.z);
  if(s>.4||q._wy==null)q._wy=s>.4?Math.atan2(-w.x,-w.z):-Math.PI/2;return q._wy},
 comp(s,rwHdg){const a=(s.dir-rwHdg)*D2R;return{hw:s.kt*Math.cos(a),xw:s.kt*Math.sin(a),xg:(s.gust||s.kt)*Math.abs(Math.sin(a))}},
 windPhrase(ap){const s=this.surface(ap);if(s.kt<3)return'wind calm';return'wind '+String(Math.round(s.dir/10)*10%360||360).padStart(3,'0')+' at '+Math.round(s.kt)+(s.gust?' gusting '+Math.round(s.gust):'')},
 phraseKo(s){if(s.kt<3)return'바람 잔잔';return String(Math.round(s.dir/10)*10%360||360).padStart(3,'0')+'° '+Math.round(s.kt)+'kt'+(s.gust?' 돌풍 '+Math.round(s.gust)+'kt':'')},
 // 가상 관측값 (시드 생성 — 실제 기상 아님)
 obs(ap){const s=this.surface(ap),k=SEEDK+':o:'+ap,h=(typeof SKT!=='undefined'&&SKT.h!=null)?SKT.h:12,el=s.el||0;
  const tC=Math.round(15+7*Math.sin((h-9)/24*2*Math.PI)+(hash(k+'t')-.5)*6-el*.0065),dew=tC-Math.round(3+hash(k+'dp')*7),
   qnh=Math.round(1003+hash(SEEDK+'q')*18+(hash(k+'q')-.5)*4+1.5*Math.sin(this.t()/900)),
   vis=this.mode==='strong'?8:this.mode==='cross'?9:10,cl=[];
  const c1=hash(k+'c1'),c2=hash(k+'c2');if(c1>.25)cl.push([c1>.75?'scattered':'few',Math.round((2+c1*3)*10)*100]);if(c2>.5)cl.push([c2>.85?'broken':'scattered',Math.round((6+c2*4)*10)*100]);
  const letter='ABCDEFGHIJKLMNOPQRSTUVWXYZ'[(Math.floor(h)+ap*3+MODES.indexOf(this.mode)*5)%26],hh=String(Math.floor(h)).padStart(2,'0'),mm=String(Math.floor((h%1)*60/10)*10).padStart(2,'0');
  return{s,tC,dew,qnh,vis,cl,letter,time:hh+mm}},
 metar(ap){const o=this.obs(ap),s=o.s,w=s.kt<3?'00000KT':String(Math.round(s.dir/10)*10%360||360).padStart(3,'0')+String(Math.round(s.kt)).padStart(2,'0')+(s.gust?'G'+Math.round(s.gust):'')+'KT',
  c=o.cl.length?o.cl.map(q=>({few:'FEW',scattered:'SCT',broken:'BKN',overcast:'OVC'}[q[0]])+String(q[1]/100).padStart(3,'0')).join(' '):'NSC',t=v=>(v<0?'M':'')+String(Math.abs(v)).padStart(2,'0');
  return(RW[ap]||{}).sn+' '+o.time+'Z '+w+' '+(o.vis>=10?'9999':o.vis*1000)+' '+c+' '+t(o.tC)+'/'+t(o.dew)+' Q'+o.qnh}};
window.WX=WX;

/* ============================ 2) 활주로 이름 · 바람 기반 배정 ============================ */
const NETR=()=>window.TAXI_NET;
const hdgOf=(x,z)=>wrap360(Math.atan2(x,-z)*R2D);
const nameNum=h=>{let n=Math.round(h/10)%36;if(n===0)n=36;return String(n).padStart(2,'0')};
const ARWN=new Map(); // ARW 객체 → {fwd: 이름(sh,ch 방향), back: 이름}
(function nameARW(){if(typeof ARW==='undefined')return;const grp={};
 for(const a of ARW)for(const sg of[1,-1]){const h=hdgOf(a.sh*sg,a.ch*sg),n=nameNum(h),key=a.p.id+':'+n,rgt=[Math.cos(h*D2R),Math.sin(h*D2R)];
  (grp[key]=grp[key]||[]).push({a,sg,n,off:a.x*rgt[0]+a.z*rgt[1]})}
 for(const k in grp){const g=grp[k].sort((p,q)=>p.off-q.off),suf=g.length===1?['']:g.length===2?['L','R']:['L','C','R'];
  g.forEach((q,i)=>{const o=ARWN.get(q.a)||{};o[q.sg>0?'fwd':'back']=q.n+(suf[i]||'');ARWN.set(q.a,o)})}})();
const arwDirName=(a,dx,dz)=>{const o=ARWN.get(a)||{};return(dx*a.sh+dz*a.ch)>=0?o.fwd:o.back};
const rwHdg=(rw,name)=>{if(rw.h!==undefined){const o=ARWN.get(rw)||{};return name===o.fwd?hdgOf(rw.sh,rw.ch):hdgOf(-rw.sh,-rw.ch)}return/^36/.test(name)?360:180};
// 이름 규칙 확장: 경사 활주로(ARW)는 실제 방위 번호 (기존 "R1" 병기 대신 교신용 번호)
const _name=RWYo.name.bind(RWYo);
RWYo.name=function(rw,north){if(!rw||rw.h===undefined)return _name(rw,north);
 const o=ARWN.get(rw)||{},p=P.position,on=safe(()=>rwAt(p.x,p.z,0))===rw;
 if(on){const h=att().hd*D2R;return arwDirName(rw,Math.sin(h),-Math.cos(h))}
 if(WX.lastDep&&WX.lastDep.rw===rw)return WX.lastDep.name;
 const fN=Math.cos(hdgOf(rw.sh,rw.ch)*D2R)>0;return(north===fN)?o.fwd:o.back};
// 출발 활주로 후보 (택싱 진입점이 있는 방향만)
function depCands(ap){const out=[],a=RW[ap];if(!a)return out;const N=NETR(),sup=N&&N.aps&&N.aps.has(ap),has=n=>!sup||((N.entries[ap+':'+n]||[]).length>0);
 for(const north of[true,false]){const n=_name(a,north);if(has(n))out.push({rw:a,north,name:n,kind:'main',len:a.len,hdg:north?360:180})}
 const r2=RWA.find(r=>r.p===a);if(r2)for(const north of[true,false]){const n=_name(r2,north);if(has(n))out.push({rw:r2,north,name:n,kind:'rw2',len:r2.len,hdg:north?360:180})}
 if(typeof ARW!=='undefined')for(const r of ARW)if(r.p===a){const o=ARWN.get(r)||{};for(const[k,sg]of[['fwd',1],['back',-1]]){const n=o[k];if(n&&sup&&has(n)){const h=hdgOf(r.sh*sg,r.ch*sg);out.push({rw:r,north:Math.cos(h*D2R)>0,name:n,kind:'arw',len:r.len,hdg:h})}}}
 return out}
const XW_LIM=20,TW_LIM=5;
const _dep=RWYo.departure.bind(RWYo);
RWYo.departure=function(ap,dst){const C=depCands(ap),s=WX.surface(ap);let pick=null,why='';
 const rq=WX.reqRwy&&Date.now()-WX.reqRwy.t<90000&&WX.reqRwy.ap===ap?C.find(c=>c.name.toUpperCase()===WX.reqRwy.name):null;
 if(rq){pick=rq;why='조종사 요청'}
 else if(s.kt<4||!C.length){const d=_dep(ap,dst);pick=C.find(c=>c.name===d.name)||Object.assign({kind:'main',hdg:d.north?360:180},d);why='바람 약함 — 목적지 방향'}
 else{const sc=C.map(c=>Object.assign({},c,WX.comp(s,c.hdg))).filter(c=>c.hw>=-TW_LIM);
  const pr=sc.filter(c=>c.kind!=='arw'&&c.xg<=XW_LIM).sort((p,q)=>(q.hw+(q.kind==='main'?.5:0))-(p.hw+(p.kind==='main'?.5:0)));
  if(pr.length){pick=pr[0];why=pick.hw>=3?'정풍 '+Math.round(pick.hw)+'kt':'측풍 '+Math.round(Math.abs(pick.xw))+'kt (한계 '+XW_LIM+'kt 이내)'}
  else{const all=sc.sort((p,q)=>p.xg-q.xg);pick=all[0]||null;why=pick?'측풍 최소 ('+Math.round(Math.abs(pick.xw))+'kt)':''}
  if(!pick){const d=_dep(ap,dst);pick=Object.assign({kind:'main',hdg:d.north?360:180},d);why='배풍 — 기본 규칙'}}
 const c=WX.comp(s,pick.hdg||360);const out={rw:pick.rw,north:pick.north,name:pick.name,kind:pick.kind,why,hw:c.hw,xw:c.xw};WX.lastDep={rw:pick.rw,name:pick.name,ap};return out};

/* ============================ 3) 기상 브리핑 요청 (WX_BRIEF) ============================ */
const cloudTxt=o=>o.cl.length?o.cl.map(q=>q[0]+' '+q[1]+' feet').join(', '):'no significant cloud';
const cloudKo=o=>o.cl.length?o.cl.map(q=>({few:'구름 조금',scattered:'구름 산재',broken:'구름 많음',overcast:'구름 덮임'}[q[0]])+' '+q[1]+'ft').join(', '):'유의 구름 없음';
const xwTxt=(s,h)=>{const c=WX.comp(s,h);if(s.kt<3)return['',''];const x=Math.round(Math.abs(c.xw)),hw=Math.round(c.hw);
 return[(x>=3?', crosswind '+x+' knots from the '+(c.xw>0?'right':'left'):'')+(hw<-1?', tailwind '+(-hw)+' knots':''),(x>=3?', '+(c.xw>0?'우':'좌')+'측풍 '+x+'kt':'')+(hw<-1?', 배풍 '+(-hw)+'kt':'')]};
function briefing(destOnly){const ok=typeof st!=='undefined'&&st,air=ok&&st.air,ap=T.airport,dst=AC_DST();let en='',ko='';
 const part=(i,isDep)=>{const o=WX.obs(i),s=o.s,w=WX.windPhrase(i),nm=(RW[i]||{}).sn;
  let rw,rh;if(isDep){const d=RWYo.departure(i,dst);rw=d.name;rh=rwHdg(d.rw,d.name)}else{rw=_name(RW[i],true);rh=360}
  const xw=xwTxt(s,rh);
  return{en:nm+' information '+o.letter+', time '+o.time+', '+w+', visibility '+(o.vis>=10?'10 kilometers or more':o.vis+' kilometers')+(o.wxEn?', '+o.wxEn:'')+', '+cloudTxt(o)+', temperature '+o.tC+', dewpoint '+o.dew+', QNH '+o.qnh+', '+(isDep?'departure':'expect')+' runway '+rw+xw[0],
   ko:nm+' 정보 '+o.letter+' ('+o.time+'Z): '+WX.phraseKo(s)+', 시정 '+(o.vis>=10?'10km 이상':o.vis+'km')+(o.wxKo&&o.wx!=='CLR'?', '+o.wxKo:'')+', '+cloudKo(o)+', 기온 '+o.tC+'° / 이슬점 '+o.dew+'°, QNH '+o.qnh+', '+(isDep?'출발':'예상')+' 활주로 '+rw+xw[1]}};
 if(!air&&!destOnly){const a=part(ap,true);en=a.en;ko=a.ko;if(dst!=null&&dst!==ap){const b=part(dst,false);en+='. Destination '+b.en;ko+='. 목적지 '+b.ko}}
 else{const b=part(dst!=null?dst:ap,false);en=b.en;ko=b.ko;if(air){const p=P.position,w=WX.at(p.x,p.y,p.z),spd=Math.round(Math.hypot(w.x,w.z)/.5144),dir=Math.round(wrap360(Math.atan2(-w.x,w.z)*R2D+0)/10)*10;
   const fr=wrap360(hdgOf(-w.x,-w.z));en+='. Wind at your altitude '+String(Math.round(fr/10)*10%360||360).padStart(3,'0')+' at '+spd;ko+='. 현재 고도 바람 '+String(Math.round(fr/10)*10%360||360).padStart(3,'0')+'° '+spd+'kt'}}
 return{en:en+'.',ko:ko+' (시뮬레이터 생성 기상)'}}
function AC_DST(){return safe(()=>window.ATCAircraft&&ATCAircraft.dstIx?ATCAircraft.dstIx():(st.tgt!=null?st.tgt:CFG.dst),null)}
const _acts=L.actions.bind(L);
L.actions=function(){const Lx=_acts();if(T.on&&typeof st!=='undefined'&&st&&!(typeof inMenu!=='undefined'&&inMenu))Lx.push({type:'WX_BRIEF',label:'Request weather briefing',why:L.connection()==='OK'?null:'수신 불가',icon:'wx'});return Lx};
const _req=A.request.bind(A);
A.request=function(type,opt){if(type!=='WX_BRIEF')return _req(type,opt);
 if(!T.on)return{ok:0,reason:'ATC OFF'};const cn=L.connection();if(cn==='RANGE'){A.sys('응답 없음 — '+(A.stationLabel?A.stationLabel():'')+' 수신 범위 밖');return{ok:0}}if(cn!=='OK')return{ok:0};
 const tx=opt&&opt.text||'',dest=/destination|arrival|enroute/i.test(tx);A.pilot(tx?tx.replace(/,?\s*$/,''):'Request weather briefing');
 if(T.busy){A.atc('Station calling, standby.');return{ok:0}}
 A.later(()=>{const b=briefing(dest);WX.ko.set(b.en,b.ko);if(WX.ko.size>40)WX.ko.delete(WX.ko.keys().next().value);A.atc(b.en);A.emit('wxBrief',{text:b.en})});return{ok:1}};
// 통신(Turn 3) 연동: 문장 인식 · 추천 문장 · 한국어 번역
const C3=window.ATCComm;
if(C3&&C3.parser){const PR=C3.parser,_parse=PR.parse.bind(PR);
 PR.parse=function(raw){const t=this.norm(raw);if(t&&/\b(weather|atis|metar|briefing|wx)\b/.test(t)&&!(T.pending&&!/\b(request|requesting|req)\b/.test(t)))return{type:'WX_BRIEF',t};
  const r=_parse(raw);if(r&&(r.type==='TAXI')&&r.runway)WX.reqRwy={name:String(r.runway).toUpperCase(),ap:T.airport,t:Date.now()};return r};
 const _tp=C3.templates.bind(C3);
 C3.templates=function(){const out=_tp(),c=this.ctx(),ok=L.connection()==='OK',add=(text,pref)=>{if(!out.some(o=>o.text===text))out.push({text,type:'WX_BRIEF',ok,why:ok?'':'수신 불가',pref:!!pref})};
  add('Request weather briefing',c.s==='PARKED');add('Request ATIS information',false);add('Request destination weather',c.air&&['CENTER','APPROACH'].includes(c.s));
  if(!c.air&&['PARKED','PUSHBACK_CLEARED'].includes(c.s))for(const d of depCands(T.airport))if(d.kind==='arw'){const text='Request taxi to runway '+d.name;if(!out.some(o=>o.text===text))out.push({text,type:'TAXI',ok:true,why:'',pref:false})}
  return out}}
window.ATC_KO_EXTRA=[
 [/^(.*)$/,(m,a)=>WX.ko.get(a)||null],
 [/^(wind calm|wind (\d{3}) at (\d+)(?: gusting (\d+))?), runway (\w+), cleared for takeoff\.$/i,(m,w,d,k,g,r)=>(d?'바람 '+d+'° '+k+'kt'+(g?' 돌풍 '+g+'kt':''):'바람 잔잔')+', 활주로 '+r+' 이륙 허가.'],
 [/^(wind calm|wind (\d{3}) at (\d+)(?: gusting (\d+))?), runway (\w+), cleared to land\.$/i,(m,w,d,k,g,r)=>(d?'바람 '+d+'° '+k+'kt'+(g?' 돌풍 '+g+'kt':''):'바람 잔잔')+', 활주로 '+r+' 착륙 허가.'],
 [/^taxi to holding point (\w+) runway (\w+)(?: via ([\w, ]+?))?, cross runway (\w+)\. Hold short of runway (\w+)\.$/i,(m,h,r,v,c,r2)=>'활주로 '+r+' 대기 지점 '+h+'까지 '+(v?v.replace(/, /g,'·')+' 경유 ':'')+'택싱, 활주로 '+c+' 횡단 허가. 활주로 '+r2+' 앞에서 대기.'],
 [/^Request (weather briefing|ATIS information|destination weather)$/i,(m,k)=>/dest/i.test(k)?'목적지 기상 요청':/atis/i.test(k)?'ATIS 정보 요청':'기상 브리핑 요청']];

/* ============================ 4) 경사 활주로(ARW) 유도로 + 활주로 횡단 ============================ */
const TI=window.TAXI_INT,N=window.TAXI_NET;const ARWSUP={};
function buildARW(){if(!TI||!N||typeof ARW==='undefined')return;
 const pv=new THREE.MeshStandardMaterial({color:0x3b3f45,roughness:.95}),yl=new THREE.MeshBasicMaterial({color:0xfacc15});
 RW.forEach((rw,ap)=>{if(!N.aps.has(ap))return;const list=ARW.filter(a=>a.p===rw);if(!list.length)return;
  const el=N.el[ap]!=null?N.el[ap]:rw.el,B=TI.mkB(ap,(x,z)=>[x,z],el),lanes=TAXI_EDGES.filter(e=>e.ap===ap&&!e.closed&&!e.runwayEntry&&e.pts.length===2);
  const rws=RWA.filter(r=>r===rw||r.p===rw),inRw=(x,z)=>rws.find(r=>Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.len/2)||null;
  list.forEach((a,k)=>{const t=a.tx;if(!t)return;const nm='W'+(k+1);
   try{
    // (1) 유도로망 연결점 J: H(hx,hz) 위의 직선 간선, 없으면 hz를 지나는 가장 가까운 세로 유도로
    let best=null;for(const e of lanes){const[p0,p1]=e.pts,dx=p1[0]-p0[0],dz=p1[1]-p0[1],L2=dx*dx+dz*dz;if(L2<1)continue;const u=((t.hx-p0[0])*dx+(t.hz-p0[1])*dz)/L2;if(u<0||u>1)continue;const d=Math.hypot(t.hx-p0[0]-dx*u,t.hz-p0[1]-dz*u);if(d<30&&(!best||d<best.d))best={e,u,d,x:p0[0]+dx*u,z:p0[1]+dz*u}}
    if(!best)for(const e of lanes){const[p0,p1]=e.pts;if(Math.abs(p1[0]-p0[0])>1)continue;const z0=Math.min(p0[1],p1[1]),z1=Math.max(p0[1],p1[1]);if(t.hz<z0||t.hz>z1)continue;const d=Math.abs(p0[0]-t.hx);
     if(!best||d<best.d)best={e,u:(t.hz-p0[1])/(p1[1]-p0[1]),d,x:p0[0],z:t.hz}}
    if(!best){N.why[ap+':'+a.id]='연결 유도로 없음';return}
    const e=best.e,nf=TI.NODE[e.from],nt=TI.NODE[e.to];let J;
    if(Math.hypot(best.x-nf.x,best.z-nf.z)<4)J=nf;else if(Math.hypot(best.x-nt.x,best.z-nt.z)<4)J=nt;
    else{J=B.node(best.x,best.z,{taxiwayName:e.taxiwayName+'/'+nm});e.closed=true;N.closedWhy[e.id]='ARW 연결로 분기점에서 분할';const i=lanes.indexOf(e);if(i>=0)lanes.splice(i,1);
     const e1=B.edge(nf,J,e.taxiwayName,{direction:e.direction}),e2=B.edge(J,nt,e.taxiwayName,{direction:e.direction});lanes.push(e1,e2)}
    // (2) 경로 폴리라인 J → H → 활주로 끝(e)
    const e1=[a.x+a.sh*a.len/2,a.z+a.ch*a.len/2],e2=[a.x-a.sh*a.len/2,a.z-a.ch*a.len/2],tE=Math.hypot(e1[0]-t.hx,e1[1]-t.hz)<Math.hypot(e2[0]-t.hx,e2[1]-t.hz)?e1:e2;
    const PL=[[J.x,J.z]];if(Math.hypot(J.x-t.hx,J.z-t.hz)>3)PL.push([t.hx,t.hz]);PL.push(tE);
    const cum=[0];for(let i=1;i<PL.length;i++)cum.push(cum[i-1]+Math.hypot(PL[i][0]-PL[i-1][0],PL[i][1]-PL[i-1][1]));const LL=cum[cum.length-1];
    const at=s=>{for(let i=1;i<PL.length;i++)if(s<=cum[i]||i===PL.length-1){const u=(s-cum[i-1])/((cum[i]-cum[i-1])||1);return[PL[i-1][0]+(PL[i][0]-PL[i-1][0])*u,PL[i-1][1]+(PL[i][1]-PL[i-1][1])*u]}};
    const slice=(s0,s1)=>{const o=[at(s0)];for(let i=1;i<PL.length-1;i++)if(cum[i]>s0&&cum[i]<s1)o.push(PL[i]);o.push(at(s1));return o};
    // (3) 횡단 활주로 구간 (2m 간격 검사)
    const xs=[];let cur=null;for(let s=0;s<=LL;s+=2){const q=at(s),r=inRw(q[0],q[1]);if(r&&!cur)cur={r,s0:s};if(!r&&cur){cur.s1=s;xs.push(cur);cur=null}}if(cur){cur.s1=LL;xs.push(cur)}
    const st0=[{s:0,n:J}];
    for(const c of xs){const sI=Math.max(4,c.s0-45),sO=Math.min(LL-90,c.s1+45),cn=TI.RWY_NAME(c.r),pair=cn.n+'/'+cn.s,qi=at(sI),qo=at(sO);
     const hi=B.node(qi[0],qi[1],{type:'crossHold',taxiwayName:nm,crossing:cn.n}),ho=B.node(qo[0],qo[1],{type:'crossHold',taxiwayName:nm,crossing:cn.n});
     st0.push({s:sI,n:hi,cross:cn.n,pair},{s:sO,n:ho})}
    const dep=arwDirName(a,(a.x-tE[0]),(a.z-tE[1])),opp=arwDirName(a,-(a.x-tE[0]),-(a.z-tE[1])),rs=dep+'/'+opp,sH=LL-75,qh=at(sH);
    const H=B.node(qh[0],qh[1],{type:'hold',holdShort:true,taxiwayName:nm,runwayEntry:rs}),R=B.node(tE[0],tE[1],{type:'runway',taxiwayName:'RWY',runwayEntry:rs});
    st0.push({s:sH,n:H});
    for(let i=0;i<st0.length-1;i++){const p=st0[i],q=st0[i+1];if(q.s-p.s<1)continue;const o={pts:slice(p.s,q.s)};if(p.cross){o.crossing=p.cross}const ed=B.edge(p.n,q.n,nm,o);if(p.cross){ed.crossing=p.cross;ed.crossPair=p.pair}}
    B.edge(H,R,nm,{direction:'oneway',runwayEntry:rs,pts:slice(sH,LL)});
    B.entry(dep,H.id,nm,a.len,0);ARWSUP[a.id]={ap,dep,conn:nm,cross:xs.map(c=>TI.RWY_NAME(c.r).n)};
    // (4) 기존 포장이 없는 연결 구간(J→H)만 포장·중앙선 추가 (+ 지면 판정 PVR)
    if(PL.length===3){const[p0,p1]=[PL[0],PL[1]],dx=p1[0]-p0[0],dz=p1[1]-p0[1],l=Math.hypot(dx,dz),cx=(p0[0]+p1[0])/2,cz=(p0[1]+p1[1])/2,th=Math.atan2(dx,dz);
     const g1=new THREE.PlaneGeometry(24,l+24).rotateX(-Math.PI/2),g2=new THREE.PlaneGeometry(.8,l).rotateX(-Math.PI/2),m1=new THREE.Mesh(g1,pv),m2=new THREE.Mesh(g2,yl);
     m1.position.set(cx,el+.065,cz);m2.position.set(cx,el+.1,cz);m1.rotation.y=m2.rotation.y=th;m1.receiveShadow=true;S.add(m1,m2);
     if(typeof PVR!=='undefined')for(let q=0;q<=l;q+=24){const x=p0[0]+dx*q/l,z=p0[1]+dz*q/l;PVR.push([x-16,x+16,z-16,z+16])}}
   }catch(err){console.error('[ATC5] ARW',a.id,err);N.why[ap+':'+a.id]='생성 오류'}});
  for(const kk in N.entries)N.entries[kk].sort((p,q)=>q.tora-p.tora)})}
safe(buildARW);
// 경로 결과에 활주로 횡단 정보 추가 + 허가 문구에 "cross runway X"
const R0=window.TaxiwayRouter,G0=window.TaxiGuide;let EMAP=null;
const emap=()=>{if(!EMAP||EMAP.n!==TAXI_EDGES.length){EMAP=new Map(TAXI_EDGES.map(e=>[e.id,e]));EMAP.n=TAXI_EDGES.length}return EMAP};
if(R0){const _route=R0.route.bind(R0);
 R0.route=function(o){const r=_route(o);if(r&&r.ok){const M=emap(),sOf=n=>{let b=1e9,bs=0;for(let i=0;i<r.points.length;i++){const d=Math.hypot(r.points[i][0]-n.x,r.points[i][1]-n.z);if(d<b){b=d;bs=r.cum[i]}}return bs};
  r.crossings=[];for(const q of r.edges){const e=M.get(q.id);if(e&&e.crossing){const nf=TAXI_NODES.find(n=>n.id===q.from),nt=TAXI_NODES.find(n=>n.id===q.to);if(!nf||!nt)continue;const a=sOf(nf),b=sOf(nt);r.crossings.push({runway:e.crossing,sIn:Math.min(a,b),sOut:Math.max(a,b)})}}}
  return r}}
if(G0){const _ph=G0.phrase.bind(G0);G0.phrase=function(r){let s=_ph(r);if(r&&r.crossings&&r.crossings.length){const c=[...new Set(r.crossings.map(q=>q.runway))];s+=', cross runway '+c.join(' and runway ')}return s}}
const TaxiCross={
 near(){const G=window.TaxiGuide,r=G&&G.route;if(!r||!r.crossings||!r.crossings.length)return null;return r.crossings.find(c=>G.s>c.sIn-60&&G.s<c.sOut+40&&G.lat<35)||null},
 onCleared(){return!!this.near()},
 // 최종 정지선이 아직 멀고 횡단 구간 근처면 "활주로 대기(HOLD_SHORT)" 자동 판정을 막음
 suppress(){const G=window.TaxiGuide,r=G&&G.route;if(!r||!r.crossings||!r.crossings.length)return false;return(r.length-G.s)>150&&r.crossings.some(c=>G.s>c.sIn-120&&G.s<c.sOut+60)}};
window.TaxiCross=TaxiCross;
// 지원 공항 문구 갱신 (Turn 4 패널 문구 — 경사 활주로 지원 반영)

/* ============================ 5) 비행 경로 평활화 (이륙 링 → 순항 링 → 착륙 링) + LNAV 연동 ============================ */
const PHI_PLAN=20,PHI_MAX=24,AP_BANK=25;  // 계획 경사 20° · 허용 24° · 오토파일럿 한계 25°(기존 코드)
const FP={path:null,npl:null,k:0,ffv:0,fft:0,cur:null,info:null,
 ff(){return(performance.now()-this.fft<1500&&ap&&ap.on&&ap.nav&&!ap.appr)?this.ffv:0},
 // ILS 추적 중 편류 보정각 (정풍/측풍 → 기수 방향 보정, 기존 ILS 횡편차 제어에 더함)
 wcaAppr(){if(!(ap&&ap.on&&ap.appr)||!st||!st.air)return 0;return wcaFor(0)},
 info2(){return this.info}};
window.FlightPath=FP;
function tas(){const gs=Math.hypot(st.v.x,st.v.z);return Math.max(40,Math.hypot(st.v.x-WX.mx,st.v.z-WX.mz)||gs)}
function wcaFor(trk){const h=trk*D2R,n=[Math.cos(h),Math.sin(h)],cr=WX.mx*n[0]+WX.mz*n[1];return Math.asin(Math.max(-.5,Math.min(.5,-cr/tas())))*R2D}
const Rturn=(v,phi)=>v*v/(G*Math.tan(phi*D2R));
const DEPX={rw:null,dir:null,u:null,lk:null,fr:0};window.ATC_DEPX=DEPX;
const vPlan=(s,sA,sF)=>{const cur=st&&st.air?Math.min(170,tas()):0;return s-sA<14000?Math.max(95,cur):sF-s<10000?88:Math.max(110,Math.min(160,Math.max((ap&&ap.spdT)||120,cur)))};
/* 순항 경로가 기준으로 삼은 이륙 링 시작 거리(없으면 null) */
function depU(){return DEPX.rw&&DEPX.u!=null?DEPX.u:(DEP.rw&&DEP.u!=null?DEP.u:null)}
function buildPath(){FP.path=null;FP.npl=null;if(typeof NPL==='undefined'||!NPL.length||CFG.free||!st)return;
 const t=RW[st.tgt];if(!t||!NPF)return;const F=NPF,p=P.position,n0=NPL.length;
 // 출발 기준: A(이륙 링 끝 +800) · 진입 방향 dv
 let A0=[NPL[0].x,NPL[0].z],a0=NPL[0].y,dv=null,pre=null;
 if(DEPX.rw&&DEPX.dir&&DEPX.u!=null&&(!st.air||DEPX.fr)){const r=DEPX.rw,d=DEPX.dir,u=DEPX.u+5600+800;A0=[r.x+d[0]*u,r.z+d[1]*u];a0=r.el+HG+22+5600*.07+56;dv=d}
 else if(!st.air){dv=[0,RPk==='N'?-1:1]}
 else{const dl=safe(()=>depLead(),null);if(dl&&!DEPX.rw)dv=[0,DEP.dz];else{const gs=Math.hypot(st.v.x,st.v.z);if(gs>20)dv=[st.v.x/gs,st.v.z/gs];else{const h=att().hd*D2R;dv=[Math.sin(h),-Math.cos(h)]}}}
 pre=[A0[0]-dv[0]*1500,A0[1]-dv[1]*1500];
 // 제어점: 출발 직선 → 기존 순항 링(지형 회피 경로) → 최종 진입 픽스 F → 진입 직선(활공 경로)
 const fz=F.z,E=[t.x,fz-7200];const Q=[{x:pre[0],z:pre[1],an:1},{x:A0[0],z:A0[1],an:1}];
 for(let i=1;i<n0-1;i++){const q=NPL[i],rx=q.x-A0[0],rz=q.z-A0[1];if(rx*dv[0]+rz*dv[1]<1200&&Math.hypot(rx,rz)<4000)continue;Q.push({x:q.x,z:q.z})}
 Q.push({x:F.x,z:F.z,an:1},{x:E[0],z:E[1],an:1});
 // 출발 직선 끝(A)에서 큰 방향 전환(역방향 등)은 필렛으로 불가 → 경사 20° 반경으로 실제 선회 호를 만들어 넣음
 safe(()=>turnAt(Q,1));
 // 선회 반경(경사 20°, 배풍 최악) → 필렛. 다리 길이가 부족하면 비고정 점 제거
 let fl=null;for(let it=0;it<80;it++){fl=fillets(Q,a0,F.y);if(!fl.bad)break;Q.splice(fl.bad,1)}
 const D=dense(Q,fl.t,fl.R);if(!D)return;
 // 진행거리 sA(A0), sF(F)
 const proj=(x,z)=>{let b=1e18,bs=0;for(let i=0;i<D.x.length;i++){const d=(D.x[i]-x)**2+(D.z[i]-z)**2;if(d<b){b=d;bs=D.s[i]}}return bs};
 const sA=proj(A0[0],A0[1]),sF=proj(F.x,F.z);D.sA=sA;D.sF=sF;
 altProfile(D,a0,F.y,sA,sF,t);
 for(const a of D.arcs){const w=WX.at(a.x,1200,a.z),v=vPlan(a.s0,sA,sF)+Math.hypot(w.x,w.z);a.bank=Math.atan(v*v/(G*a.R))*R2D}
 // 링 배치: 이륙 링(800m) → 1600 → 2400 → 순항 간격 → 2400 → 1600 → F → 착륙 링(800m)
 const span=sF-sA,sp=Math.max(3200,span/16),S=[sA];let s=sA,gi=0;const G0g=[1600,2400];
 while(true){const g=gi<G0g.length?G0g[gi]:sp;gi++;s+=g;if(s>sF-4000-sp*.4)break;S.push(s)}
 for(const q of[sF-4000,sF-1600,sF])if(q>sA+800)S.push(q);
 for(const a of D.arcs){if(a.dl<12*D2R)continue;const nk=Math.max(1,Math.round(a.dl/(30*D2R)));for(let j=0;j<nk;j++)S.push(a.s0+(a.s1-a.s0)*(j+.5)/nk)}
 S.sort((p,q)=>p-q);const S2=[];for(const q of S){if(q<sA-1||q>sF+1)continue;if(S2.length&&q-S2[S2.length-1]<700&&q!==sF){continue}if(S2.length&&q===sF&&q-S2[S2.length-1]<700)S2.pop();S2.push(q)}
 while(S2.length>RR.length)for(let i=S2.length-2;i>0&&S2.length>RR.length;i-=2)S2.splice(i,1);
 const P3=S2.map(q=>{const i=D.idx(q);return new V3(D.xAt(q),D.yAt(q),D.zAt(q))});
 NPL.length=0;for(const v of P3)NPL.push(v);
 RR.forEach((m,i)=>{if(i<NPL.length){const s0=S2[i],a=[D.xAt(s0-60),D.yAt(s0-60),D.zAt(s0-60)],b=[D.xAt(s0+60),D.yAt(s0+60),D.zAt(s0+60)],dir=new V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
   m.position.copy(NPL[i]);m.lookAt(NPL[i].clone().add(dir));m.userData.d.copy(dir);m.userData.on=1}else m.userData.on=0});
 RRn=0;FP.path=D;FP.npl=NPL;FP.k=0;FP.bu=depU();
 let mx=0;for(const a of D.arcs)mx=Math.max(mx,a.bank);FP.sum={turns:D.arcs.filter(a=>a.dl>5*D2R).length,maxBank:mx,len:D.L}}
function turnAt(Q,i){if(Q.length<i+2)return;const Ai=Q[i],Pv=Q[i-1];let ux=Ai.x-Pv.x,uz=Ai.z-Pv.z,l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;
 // 목표점: A 뒤 첫 제어점 중 A에서 충분히 먼 점
 const w=WX.at(Ai.x,1200,Ai.z),R=Rturn(vPlan(0,0,1e9)+Math.hypot(w.x,w.z),PHI_PLAN),stp=4*D2R;
 let k=i+1;while(k<Q.length-1&&!Q[k].an&&Math.hypot(Q[k].x-Ai.x,Q[k].z-Ai.z)<2.5*R)k++;
 const Wp=Q[k],dx=Wp.x-Ai.x,dz=Wp.z-Ai.z,dl=Math.acos(Math.max(-1,Math.min(1,(dx*ux+dz*uz)/(Math.hypot(dx,dz)||1))));if(dl<45*D2R)return;
 if(k>i+1)Q.splice(i+1,k-i-1);
 const sim=side=>{let h=Math.atan2(ux,-uz),x=Ai.x,z=Ai.z;const pts=[];for(let n=0;n<95;n++){const bx=Wp.x-x,bz=Wp.z-z,bh=Math.atan2(bx,-bz),e=Math.atan2(Math.sin(bh-h),Math.cos(bh-h));if(Math.abs(e)<stp&&n>0)return pts;
   const h2=h+side*stp,c=2*R*Math.sin(stp/2),hm=h+side*stp/2;x+=Math.sin(hm)*c;z+=-Math.cos(hm)*c;h=h2;pts.push({x,z,an:1,turn:1})}return null};
 const side0=Math.sign(ux*dz-uz*dx)||1;let pts=sim(side0)||sim(-side0);if(!pts||!pts.length)return;
 // 4° 간격 점을 1개씩 걸러 사용 (필렛이 사이를 다시 둥글게 만듦)
 pts=pts.filter((q,j)=>j%2===1||j===pts.length-1);Q.splice(i+1,0,...pts)}
function fillets(Q,a0,fy){const m=Q.length,t=new Array(m).fill(0),R=new Array(m).fill(0),need=new Array(m).fill(0),dl=new Array(m).fill(0),u=[];
 for(let i=0;i<m-1;i++){const dx=Q[i+1].x-Q[i].x,dz=Q[i+1].z-Q[i].z,l=Math.hypot(dx,dz)||1;u.push({x:dx/l,z:dz/l,l})}
 let LT=0;for(const q of u)LT+=q.l;const sFq=LT-u[m-2].l;let s=0;for(let i=1;i<m-1;i++){s+=u[i-1].l;const c=Math.max(-1,Math.min(1,u[i-1].x*u[i].x+u[i-1].z*u[i].z));dl[i]=Math.acos(c);if(dl[i]<.003)continue;
  if(dl[i]>170*D2R)return{bad:Q[i].an?(i+1<m-1&&!Q[i+1].an?i+1:(!Q[i-1].an?i-1:0)):i,t,R};
  const w=WX.at(Q[i].x,1200,Q[i].z),W=Math.hypot(w.x,w.z),v=vPlan(s,1500,sFq)+W;R[i]=Rturn(v,PHI_PLAN);need[i]=R[i]*Math.tan(dl[i]/2)}
 for(let i=1;i<m-1;i++){if(!need[i])continue;const li=u[i-1].l,lo=u[i].l,shI=need[i-1]?li*need[i]/(need[i]+need[i-1]):(i-1===0?li*.9:li),shO=need[i+1]?lo*need[i]/(need[i]+need[i+1]):(i+1===m-1?lo*.6:lo);
  t[i]=Math.min(need[i],shI,shO);const Re=t[i]/Math.tan(dl[i]/2);R[i]=Re}
 // 허용 경사 초과 점 찾기 (고정점이면 이웃 비고정점 제거)
 let worst=0,wb=0;s=0;for(let i=1;i<m-1;i++){s+=u[i-1].l;if(!t[i])continue;const w=WX.at(Q[i].x,1200,Q[i].z),v=vPlan(s,1500,sFq)+Math.hypot(w.x,w.z),bank=Math.atan(v*v/(G*R[i]))*R2D;if(bank>PHI_MAX&&bank>wb){wb=bank;worst=i}}
 if(worst){let k=worst;if(Q[k].an){k=(k+1<m-1&&!Q[k+1].an)?k+1:(!Q[k-1].an?k-1:0)}if(k)return{bad:k,t,R}}
 return{bad:0,t,R}}
function dense(Q,t,R){const X=[],Z=[],S=[],K=[],arcs=[];let s=0;const push=(x,z,k)=>{if(X.length){s+=Math.hypot(x-X[X.length-1],z-Z[Z.length-1])}X.push(x);Z.push(z);S.push(s);K.push(k)};
 const m=Q.length;let cx=Q[0].x,cz=Q[0].z;push(cx,cz,0);
 const line=(x,z)=>{const l=Math.hypot(x-cx,z-cz),n=Math.max(1,Math.ceil(l/150));for(let j=1;j<=n;j++)push(cx+(x-cx)*j/n,cz+(z-cz)*j/n,0);cx=x;cz=z};
 for(let i=1;i<m-1;i++){const a=Q[i-1],b=Q[i],c=Q[i+1],l1=Math.hypot(b.x-a.x,b.z-a.z)||1,l2=Math.hypot(c.x-b.x,c.z-b.z)||1,u1=[(b.x-a.x)/l1,(b.z-a.z)/l1],u2=[(c.x-b.x)/l2,(c.z-b.z)/l2];
  if(!t[i]){line(b.x,b.z);continue}
  const ti=[b.x-u1[0]*t[i],b.z-u1[1]*t[i]],to=[b.x+u2[0]*t[i],b.z+u2[1]*t[i]],side=Math.sign(u1[0]*u2[1]-u1[1]*u2[0])||1,rgt=[-u1[1],u1[0]],Ri=R[i],C=[ti[0]+rgt[0]*side*Ri,ti[1]+rgt[1]*side*Ri];
  line(ti[0],ti[1]);const s0=s,a0=Math.atan2(ti[1]-C[1],ti[0]-C[0]);let da=Math.atan2(to[1]-C[1],to[0]-C[0])-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
  const n=Math.max(2,Math.ceil(Math.abs(da)/(3*D2R)),Math.ceil(Ri*Math.abs(da)/150));for(let j=1;j<=n;j++){const q=a0+da*j/n;push(C[0]+Ri*Math.cos(q),C[1]+Ri*Math.sin(q),side/Ri)}cx=to[0];cz=to[1];
  const w=WX.at(b.x,1200,b.z),v=vPlan(s0,1500,1e9)+Math.hypot(w.x,w.z);arcs.push({s0,s1:s,R:Ri,side,dl:Math.abs(da),bank:Math.atan(v*v/(G*Ri))*R2D,x:b.x,z:b.z})}
 line(Q[m-1].x,Q[m-1].z);if(X.length<2)return null;
 const D={x:X,z:Z,s:S,k:K,arcs,L:s,y:new Float32Array(X.length)};
 D.idx=q=>{let lo=0,hi=S.length-1;if(q<=0)return 0;if(q>=S[hi])return hi-1;while(hi-lo>1){const md=(lo+hi)>>1;if(S[md]<=q)lo=md;else hi=md}return lo};
 const it=(A2)=>q=>{const i=D.idx(q),j=Math.min(S.length-1,i+1),u=(S[j]-S[i])?(q-S[i])/(S[j]-S[i]):0;return A2[i]+(A2[j]-A2[i])*Math.max(0,Math.min(1,u))};
 D.xAt=it(X);D.zAt=it(Z);D.yAt=it(D.y);D.kAt=q=>K[Math.min(K.length-1,D.idx(q)+1)];return D}
function altProfile(D,a0,fy,sA,sF,t){const n=D.x.length,fl=new Float32Array(n),req=new Float32Array(n),al=D.y,H0=Math.min(900,(sF-sA)*.1),IN=i=>D.s[i]>sA&&D.s[i]<sF;
 for(let i=0;i<n;i++){if(!IN(i))continue;const j=Math.min(n-1,i+1),k=j===i?i-1:i,dx=D.x[j]-D.x[k],dz=D.z[j]-D.z[k],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;let m=0;
  for(const o of[-350,-175,0,175,350])m=Math.max(m,obsH(D.x[i]+nx*o,D.z[i]+nz*o));fl[i]=m+CLR+HG}
 const gUp=i=>D.s[i]-sA<8000?.07:.05,gDn=.0524;
 // req: 지형 하한 + "앞의 높은 지형까지 상승 가능" 조건 (뒤에서부터 상승 한계 역산)
 for(let i=n-1;i>=0;i--){req[i]=fl[i];if(i<n-1&&IN(i)&&IN(i+1))req[i]=Math.max(req[i],req[i+1]-gUp(i)*(D.s[i+1]-D.s[i]))}
 for(let i=0;i<n;i++){const s=D.s[i];if(s<=sA)al[i]=a0-(sA-s)*.07;else if(s>=sF)al[i]=fy-(s-sF)*.0524;else{const u=(s-sA)/(sF-sA);al[i]=Math.min(3500,Math.max(req[i],a0*(1-u)+fy*u+H0*4*u*(1-u)))}}
 // F(활공 진입 고도)까지 3° 이하로 내려갈 수 있게 하강 시작점 보정 — req 아래로는 내리지 않음
 for(let i=n-2;i>=0;i--){if(!IN(i))continue;al[i]=Math.max(req[i],Math.min(al[i],al[i+1]+gDn*(D.s[i+1]-D.s[i])))}
 // 출발 고도에서 상승 한계 (지형 하한이 더 높으면 지형 우선)
 for(let i=1;i<n;i++){if(!IN(i))continue;al[i]=Math.max(req[i],Math.min(al[i],al[i-1]+gUp(i)*(D.s[i]-D.s[i-1])))}
 // 수직 전환 둥글게 (약 750m 이동 평균, 하한 재적용)
 const sm=Float32Array.from(al);for(let i=2;i<n-2;i++){const s=D.s[i];if(s<=sA+300||s>=sF-300)continue;sm[i]=Math.max(req[i],(al[i-2]+al[i-1]+al[i]+al[i+1]+al[i+2])/5)}al.set(sm)}
// 현재 위치의 경로 투영
function track(p){const D=FP.path;if(!D)return null;const n=D.x.length;let b=1e18,bi=FP.k;const i0=Math.max(0,FP.k-15),i1=Math.min(n-2,FP.k+120);
 const scan=(a,z)=>{for(let i=a;i<=z;i++){const ax=D.x[i],az=D.z[i],dx=D.x[i+1]-ax,dz=D.z[i+1]-az,L2=dx*dx+dz*dz||1,u=Math.max(0,Math.min(1,((p.x-ax)*dx+(p.z-az)*dz)/L2)),d=(p.x-ax-dx*u)**2+(p.z-az-dz*u)**2;if(d<b){b=d;bi=i}}};
 scan(i0,i1);if(b>9e6)scan(0,n-2);FP.k=bi;const i=bi,ax=D.x[i],az=D.z[i],dx=D.x[i+1]-ax,dz=D.z[i+1]-az,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,u=Math.max(0,Math.min(1,((p.x-ax)*ux+(p.z-az)*uz)/l));
 const s=D.s[i]+u*l,e=(p.x-ax)*-uz+(p.z-az)*ux;return{s,e,chi:hdgOf(ux,uz),D}}
const _lnav=window.lnav;
window.lnav=function(p,at){FP.fft=0;ap.cap=0;
 if(!st.air||CFG.free||!NPL.length)return _lnav(p,at);
 const D=FP.path;if(!D||FP.npl!==NPL||RRn>=NPL.length){_lnav(p,at);if(RRn>=NPL.length&&ap.nav)ap.hdgT=wrap360(ap.hdgT+wcaFor(0));return}
 // 경사 활주로 이륙 링 구간: 링 축 방향으로 (기존 로직은 남북 활주로 기준)
 if(RRn<1&&DEPX.rw&&DEPX.fr&&DEPX.dir){let m=null,lst=null;for(const r of DEP.r)if(r.visible){lst=r;if(!m&&((r.position.x-p.x)*DEPX.dir[0]+(r.position.z-p.z)*DEPX.dir[1])>700)m=r}m=m||lst;
  if(m){const brg=hdgOf(m.position.x-p.x,m.position.z-p.z);ap.hdgT=wrap360(brg+wcaFor(brg));ap.altT=m.position.y;return}}
 const tr=track(p);if(!tr||tr.s<5){if(!DEPX.rw)return _lnav(p,at)}
 if(!tr)return;const gs=Math.hypot(st.v.x,st.v.z),Lx=Math.max(500,gs*7),chiC=wrap360(tr.chi-Math.atan2(tr.e,Lx)*R2D),wca=wcaFor(chiC);
 const h=chiC*D2R,tc=[Math.sin(h),-Math.cos(h)],nc=[Math.cos(h),Math.sin(h)],cr=WX.mx*nc[0]+WX.mz*nc[1],TA=tas(),Vg=Math.max(30,WX.mx*tc[0]+WX.mz*tc[1]+Math.sqrt(Math.max(1,TA*TA-cr*cr)));
 const kap=D.kAt(tr.s+Vg*2.5),phi=Math.max(-(AP_BANK-1),Math.min(AP_BANK-1,Math.atan(Vg*Vg*kap/G)*R2D));
 /* 선회 속도 상한: 앞으로 35초 안의 가장 급한 곡선을 경사 20도 이하로 돌 수 있는 속도까지만(너무 빠르면 반경이 커서 링을 못 지남). 코어 AP 가 ap.cap 을 속도 목표 상한으로 씀 */
 {let km=0;const la=Math.max(3000,gs*35);for(let q=0;q<=la;q+=250)km=Math.max(km,Math.abs(D.kAt(tr.s+q)));ap.cap=km>1e-5?Math.max(68,Math.sqrt(G*Math.tan(PHI_PLAN*D2R)/km)-Math.hypot(WX.mx,WX.mz)*.3):0}
 ap.hdgT=wrap360(chiC+wca);ap.altT=D.yAt(tr.s+Math.max(600,gs*10));if(RRn>=NPL.length-3)ap.spdT=Math.min(ap.spdT,95);
 FP.ffv=phi;FP.fft=performance.now();FP.cur={s:tr.s,e:tr.e,wca,phi,Vg}};
const _rs=window.routeSet;
window.routeSet=function(){const r=_rs.apply(this,arguments);safe(buildPath);return r};
// 링 수 확장(30 → 48) · 안내선 버퍼 확장
for(let i=RR.length;i<48;i++){const m=new THREE.Mesh(new THREE.RingGeometry(38,43,36),new THREE.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:.4,side:THREE.DoubleSide,depthWrite:false,fog:false}));m.visible=false;m.userData.d=new V3();S.add(m);RR.push(m)}
{const old=RL.geometry.attributes.position;RL.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3*420),3));old&&old.array&&RL.geometry.attributes.position.array.set(old.array.subarray(0,Math.min(old.array.length,1260)))}
const _ringU=window.ringU;
window.ringU=function(){_ringU();safe(arwRings);
 /* 활주로 위에서 이륙 링 위치(DEP.u)가 달라지면(정지 중 재계산, 굴러가기 시작, 위치 이동) 순항 링이 이륙 링 끝에 안 붙으므로 경로를 다시 만든다 */
 if(!st.air&&!st.dead&&!CFG.free&&FP.npl===NPL&&NPL.length){const u=depU();if(u!=null&&FP.bu!=null&&Math.abs(u-FP.bu)>25&&performance.now()-RPt>1200)safe(routeSet)}
 safe(pathLine);
 /* 순항 링을 모두 지난 뒤(경로 끝)에는 기본 안내선이 꺼지므로, 접근 링을 따라 시단까지 선을 이어 그림 */
 if(!RL.visible&&st.air&&!st.dead&&!CFG.free&&(CFG.ring>0||(ap&&ap.nav))&&RRn>=NPL.length){const p=P.position,a=RL.geometry.attributes.position.array;let k=0;a[k++]=p.x;a[k++]=p.y;a[k++]=p.z;k=aprLine(a,k);if(k>3){RL.visible=true;RL.geometry.setDrawRange(0,k/3);RL.geometry.attributes.position.needsUpdate=true}}};
function arwRings(){const p=P.position,show=!CFG.free&&(CFG.ring>0||(ap&&ap.nav))&&!st.dead,gs0=Math.hypot(st.v.x,st.v.z);
 if(!st.air&&!st.landed){const rw=DEP.rw;if(rw&&rw.h!==undefined){const h=att().hd*D2R,sg=Math.sign(Math.sin(h)*rw.sh-Math.cos(h)*rw.ch)||1,dir=[rw.sh*sg,rw.ch*sg];
   if(DEPX.rw!==rw||!DEPX.dir||DEPX.dir[0]!==dir[0]){DEPX.rw=rw;DEPX.dir=dir;DEPX.lk=null}
   const uP=(p.x-rw.x)*dir[0]+(p.z-rw.z)*dir[1];if(DEPX.lk==null||gs0<2.5)DEPX.lk=uP+minTO(rw,gs0);DEPX.u=Math.max(DEPX.lk,uP+350+gs0*2);DEPX.fr=0}
  else{DEPX.rw=null;DEPX.dir=null}}
 else if(DEPX.rw){const rw=DEPX.rw,al=(p.x-rw.x)*DEPX.dir[0]+(p.z-rw.z)*DEPX.dir[1];
  if(!st.air||!show||al>DEPX.u+5600+900||p.y-rw.el>900||Math.hypot(p.x-rw.x,p.z-rw.z)>14000){DEPX.rw=null;DEPX.dir=null}else{DEPX.fr=1;DEP.rw=rw;DEP.fr=1;DEP.u=DEPX.u}}
 if(!DEPX.rw){if(DEPX.rot){DEPX.rot=0;for(const m of DEP.r)m.rotation.set(0,0,0)}return}DEPX.rot=1;const rw=DEPX.rw,d=DEPX.dir;let nx=true;
 DEP.r.forEach((m,i)=>{const s=i*800,x=rw.x+d[0]*(DEPX.u+s),z=rw.z+d[1]*(DEPX.u+s);m.position.set(x,rw.el+HG+22+s*.07,z);m.lookAt(x+d[0]*10,m.position.y+.7,z+d[1]*10);
  const vis=show&&((x-p.x)*d[0]+(z-p.z)*d[1])>60;m.visible=vis;if(vis){const f=nx;nx=false;m.material.color.setHex(f?0xfacc15:0x38bdf8);m.material.opacity=f?.85:.35}})}
// 안내선: 링 사이 직선 대신 평활화된 실제 경로(곡선)를 그림
/* 착륙: 안내선을 접근 링(보이는 것만, 먼 것부터)과 활주로 시단까지 이어 붙임. 경로 끝(F) 뒤에도 선이 끊기지 않게 */
const APW=new V3();
function aprLine(a,k){const g=APR[st.tgt];if(!g)return k;let n=0;for(const m of g){if(!m.visible||k>=a.length-6)continue;m.getWorldPosition(APW);a[k++]=APW.x;a[k++]=APW.y;a[k++]=APW.z;n++}
 if(n){const rw=RW[st.tgt];a[k++]=rw.x;a[k++]=rw.el+HG+4;a[k++]=rw.z+rw.len/2-300}return k}
function pathLine(){const D=FP.path;if(!D||FP.npl!==NPL||!RL.visible)return;const a=RL.geometry.attributes.position.array,p=P.position;let k=0;a[k++]=p.x;a[k++]=p.y;a[k++]=p.z;
 /* 이륙 링이 남아 있으면 안내선이 그 링들을 차례로 지나 경로(순항 링)로 이어지게 */
 if(RRn<1)for(const r of DEP.r)if(r.visible&&k<a.length-3){a[k++]=r.position.x;a[k++]=r.position.y;a[k++]=r.position.z}
 const tr=st.air?track(p):null,s0=tr?tr.s:(D.sA||0),end=Math.min(D.L,(D.sF||D.L)+200),stp=Math.max(150,(end-s0)/400);
 for(let s=s0+stp;s<=end&&k<a.length-3;s+=stp){a[k++]=D.xAt(s);a[k++]=D.yAt(s);a[k++]=D.zAt(s)}k=aprLine(a,k);RL.geometry.setDrawRange(0,k/3);RL.geometry.attributes.position.needsUpdate=true}
// 조종 보조 표시: 다음 선회 경사·반경, 편류 보정
const IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17c4 0 6-3 9-6s5-5 9-5"/><path d="M17 4l4 2-2 4"/><circle cx="3" cy="17" r="1.5" fill="currentColor"/></svg>';
let fpLast='';
function fpTick(){const el=document.getElementById('fpInfo');if(!el)return;let h='';
 try{if(typeof st!=='undefined'&&st&&st.air&&!st.dead&&!CFG.free&&FP.path&&FP.npl===NPL&&RRn<NPL.length&&(CFG.ring>0||(ap&&ap.nav))&&!(typeof inMenu!=='undefined'&&inMenu)){
  const p=P.position,tr=track(p);if(tr){const D=FP.path,nx=D.arcs.find(a=>a.s1>tr.s+50&&a.dl>5*D2R),gs=Math.hypot(st.v.x,st.v.z),TA=tas(),w=Math.hypot(WX.mx,WX.mz),wca=wcaFor(tr.chi);
   const parts=[];if(nx){const dist=Math.max(0,nx.s0-tr.s),Vg=gs||TA,bank=Math.atan(Vg*Vg/(G*nx.R))*R2D;parts.push((nx.side>0?'우':'좌')+'선회 <b>'+Math.round(bank)+'°</b>'+(bank>AP_BANK?' <span class="w">(한계 초과 — 감속)</span>':'')+' · R '+(nx.R/1000).toFixed(1)+'km · '+(dist<1000?Math.round(dist)+'m':(dist/1000).toFixed(1)+'km')+' 후')}
   else parts.push('직선 구간');
   parts.push('경로 편차 '+Math.round(Math.abs(tr.e))+'m'+(Math.abs(tr.e)>30?(tr.e>0?' 우':' 좌'):''));
   if(w>1)parts.push('바람 '+Math.round(w/.5144)+'kt · 편류 보정 '+Math.abs(wca).toFixed(0)+'°'+(wca>0?'R':'L'));
   if(ap&&ap.on&&ap.nav&&FP.ff())parts.push('LNAV 경사 '+Math.round(FP.ff())+'°');
   h=IC+'<span>'+parts.join(' · ')+'</span>'}}}catch(e){h=''}
 if(h!==fpLast){fpLast=h;el.innerHTML=h;el.style.display=h?'flex':'none'}}
setInterval(fpTick,250);

/* ============================ 6) ATC 패널: 기상 줄 · 바람 모드 ============================ */
const WIC='<svg class="wxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h7"/></svg>';
let wxLast='';
function wxRender(){const nt=document.getElementById('atcNt');if(!nt)return;let el=document.getElementById('atcWx');
 if(!el){el=document.createElement('div');el.id='atcWx';el.className='nt';const au=document.getElementById('atcAu');(au||nt).parentNode.insertBefore(el,(au||nt).nextSibling);
  el.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;ev.stopPropagation();if(b.dataset.k==='mode')WX.cycle();else if(b.dataset.k==='brief')A.request('WX_BRIEF')})}
 const ap=T.airport!=null?T.airport:0,s=WX.surface(ap),d=safe(()=>RWYo.departure(ap,AC_DST()),null),st0=typeof st!=='undefined'&&st;
 const air=st0&&st.air,line='기상 '+(RW[ap]||{}).sn+' '+WX.phraseKo(s)+' · QNH '+WX.obs(ap).qnh+(d&&!air?' · 출발 활주로 '+d.name+(d.why?' ('+d.why+')':''):'');
 const h=WIC+'<span class="wxt">'+line+'<small>'+WX.metar(ap)+' · 시뮬레이터 생성 기상'+(Object.keys(ARWSUP).length?' · 경사 활주로 '+Object.keys(ARWSUP).length+'개 유도로 안내':'')+'</small></span><button data-k="mode" title="바람 모드 변경">바람: '+MODE_KO[WX.mode]+'</button>';
 if(h!==wxLast){wxLast=h;el.innerHTML=h}}
setInterval(()=>safe(wxRender),1000);
// 활주로 횡단 접근 안내 (허가된 횡단만)
const said=new Set();setInterval(()=>safe(()=>{const G=window.TaxiGuide,r=G&&G.route;if(!r||!r.crossings){said.clear();return}
 for(const c of r.crossings){const d=c.sIn-G.s,k=r.length+':'+c.sIn;if(d<120&&d>-5&&!said.has(k)){said.add(k);toast('활주로 '+c.runway+' 횡단 허가됨 — 좌우 확인 후 정지 없이 신속히 횡단','g')}}}),500);
window.ATC5={WX,FlightPath:FP,TaxiCross,ARWSUP,depCands,briefing};
})();

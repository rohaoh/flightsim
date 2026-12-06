/* ===== MCDU (실제 MCDU 방식) — 페이지 확장 · 스크래치패드 입력 · 전체 화면(태블릿형) =====
 - 기존 mcRows/drawMCDU/mcduHot/mcKey/mcLsk 를 감싸서 확장(원래 페이지·함수는 그대로 사용).
 - 스크래치패드에 값 입력 → LSK 눌러 필드 입력 (실제 MCDU 와 같은 방식). 잘못된 값은 FORMAT ERROR 등 메시지.
 - 상단 메뉴 "MCDU" 버튼 / 콕핏 MCDU 화면 더블클릭(더블탭) → 전체 화면.
 - 성능 값(V1/VR/V2, VAPP, 연료 예측)은 시뮬레이터 값으로 계산한 추정치. */
(function(){'use strict';
if(typeof MC==='undefined'||typeof mcRows!=='function')return;
const $=id=>document.getElementById(id);
const G='#2cff7a',W='#ffffff',M='#ff6bd6',Cy='#3dc0ff',A='#ffb020',Y='#ffe14a';
const f=n=>Math.round(n),pd=(v,n)=>String(v).padStart(n||2,'0'),kt=()=>st.ias*1.944,altFt=()=>P.position.y*3.281;
const FMS=window.FMS={flt:'SKY611',ci:30,crz:null,flex:null,ph:null,fo:0,mda:null,dh:null,vor:'',vorF:null,irs:0,ffr:6,lastF:null,lastT:0,appConf:'FULL',transAlt:5000,thrRed:1500,acc:1500};
try{const cs=window.ATCData&&ATCData.callsign;if(cs&&cs.tel)FMS.flt=(cs.icao||'SKY')+(cs.num||'611')}catch(e){}
// 연료 유량(kg/s) 실측 평활
setInterval(()=>{if(typeof st==='undefined'||!st||st.fuel==null)return;const n=performance.now();if(FMS.lastF!=null&&n>FMS.lastT){const r=(FMS.lastF-st.fuel)/((n-FMS.lastT)/1000);if(r>=0&&r<80)FMS.ffr+=(Math.max(.5,r)-FMS.ffr)*.15}FMS.lastF=st.fuel;FMS.lastT=n},2000);
const row=(ls,l,lc,lf,rs,r,rc,rf)=>({ls,l,lc,lf,rs,r,rc,rf});
const msg=m=>{mcMsg(m);return false};
const sp=()=>MC.sp.trim().toUpperCase();
const take=()=>{const v=sp();MC.sp='';return v};
const acT=()=>ACT[ACI>>1]||ACT[0];
const depI=()=>st.dep==null?(typeof CFG!=='undefined'?CFG.dep:0):st.dep;
const destRw=()=>RW[st.tgt];
function gw(){return(typeof EM!=='undefined'?EM:48000)+(st.pax|0)*95+st.fuel}
function vspeeds(){const vr0=(typeof VR!=='undefined'?VR:60)*1.944,k=Math.sqrt(gw()/((typeof EM!=='undefined'?EM:48000)+((typeof PXH!=='undefined'?PXH:176)*95)+(typeof FMAX!=='undefined'?FMAX:19000)*.6));
 const vr=f(vr0*Math.max(.85,Math.min(1.12,k)));return{v1:vr-4,vr,v2:vr+8,vls:f(vr*1.02)}}
function destWind(){const t=st.tgt;if(!window.WX||t==null)return null;const s=WX.surface(t),o=WX.obs(t);return{dir:f(s.dir),kt:f(s.kt),qnh:o.qnh,tC:o.tC,hw:WX.comp?WX.comp(s,360).hw:0}}
function phase(){if(FMS.ph)return FMS.ph;if(!st.air)return'TO';const crzM=(FMS.crz?FMS.crz*100:ap.altT*3.281)/3.281;if(destD()<16000)return'APPR';if(st.v.y<-2.5)return'DES';if(P.position.y<crzM-60&&st.v.y>.8)return'CLB';return'CRZ'}
const PHS=['TO','CLB','CRZ','DES','APPR','GA'];
const flTxt=ft=>ft==null?'-----':ft>=FMS.transAlt?'FL'+pd(f(ft/100),3):String(f(ft/10)*10);
// F-PLN 웨이포인트: NPL(링 경로)에서 방향 변화/거리 기준으로 추림
function wpts(){const L=[],dp=RW[depI()],tg=destRw();if(!dp||!tg)return L;L.push({n:dp.sn+(window.ATCRunway&&ATCRunway.departure?'·'+(ATCRunway.departure(depI(),st.tgt).name||''):''),x:dp.x,z:dp.z,a:dp.el*3.281,k:'dep'});
 if(typeof NPL!=='undefined'&&NPL.length){let last=NPL[0],lh=null,n=1;for(let i=1;i<NPL.length-1;i++){const p=NPL[i],h=Math.atan2(NPL[i+1].x-p.x,-(NPL[i+1].z-p.z)),d=Math.hypot(p.x-last.x,p.z-last.z);
   if(d>3500||(lh!=null&&Math.abs(((h-lh)*57.3+540)%360-180)>14&&d>900)){L.push({n:'WP'+pd(n++),x:p.x,z:p.z,a:p.y*3.281,i});last=p}lh=h}}
 if(typeof NPF!=='undefined'&&NPF)L.push({n:'FAF',x:NPF.x,z:NPF.z,a:NPF.y*3.281,k:'faf'});
 L.push({n:tg.sn+'·'+(typeof RWY_DEP!=='undefined'?'':'')+'RWY',x:tg.x,z:tg.z,a:tg.el*3.281,k:'dst'});return L}
function brgDist(x,z){const p=P.position;return{b:((Math.atan2(x-p.x,-(z-p.z))*57.2958)+360)%360,d:Math.hypot(x-p.x,z-p.z)}}
function destD(){const t=destRw();return t?Math.hypot(t.x-P.position.x,t.z-P.position.z):0}
function efob(){const d=destD(),gs=st.air?Math.max(60,st.v.length()):acT().crz,t=d/gs+(st.air?0:240);return{t,f:Math.max(0,st.fuel-FMS.ffr*t)}}
const clock=s=>{const d=new Date(Date.now()+s*1000);return pd(d.getUTCHours())+pd(d.getUTCMinutes())};

const P0=mcRows;
const PAGES={
 MENU(){return{t:'MCDU MENU',r:[row('',' <FMGC',G,()=>go('INIT'),'','AIRPORTS>',W,()=>go('AIRPT')),row('',' <F-PLN',W,()=>go('F-PLN'),'','DIR TO>',W,()=>go('DIR')),
  row('',' <PERF',W,()=>go('PERF'),'','ATC COMM>',W,()=>go('ATCC')),row('',' <FUEL PRED',W,()=>go('FUEL'),'','DATA>',W,()=>go('DATA')),
  row('',' <PROG',W,()=>go('PROG'),'','ENG/A-ICE>',W,()=>go('SEC')),row('',' <RAD NAV',W,()=>go('RAD'),'','AP/FCU>',W,()=>go('AP'))]}},
 INIT(){const dp=RW[depI()],tg=destRw(),irs=FMS.irs?Math.min(1,(performance.now()-FMS.irs)/8000):(st.air?1:0);
  return{t:'INIT',r:[row('CO RTE','NONE',Cy,null,'FROM/TO',(dp?dp.sn:'----')+'/'+(tg?tg.sn:'----'),Cy,()=>{const v=take(),m=/^([A-Z]+)?\/?([A-Z]+)$/.exec(v);if(!m)return msg('FORMAT ERROR');const i=RW.findIndex(a=>a.sn===m[2]);if(i<0)return msg('NOT IN DATABASE');if(m[1]&&RW.findIndex(a=>a.sn===m[1])!==depI())return msg('NOT ALLOWED');mcDest(i)}),
   row('ALTN/CO RTE','----/NONE',Cy,null,'',irs>=1?'IRS ALIGNED':irs>0?'ALIGN '+f(irs*100)+'%':'ALIGN IRS>',irs>=1?G:A,()=>{if(!FMS.irs)FMS.irs=performance.now()}),
   row('FLT NBR',FMS.flt,Cy,()=>{const v=take();if(!/^[A-Z0-9]{2,8}$/.test(v))return msg('FORMAT ERROR');FMS.flt=v}),
   row('COST INDEX',String(FMS.ci),Cy,()=>{const v=+take();if(!(v>=0&&v<=999))return msg('ENTRY OUT OF RANGE');FMS.ci=f(v)},'TROPO','36090',Cy),
   row('CRZ FL/TEMP',(FMS.crz?'FL'+pd(FMS.crz,3):'-----')+'/'+(FMS.crz?f(15-FMS.crz*100*.00198)+'°':'---°'),FMS.crz?Cy:A,()=>{const v=take().replace(/^FL/,''),n=+v;if(!(n>=10&&n<=410))return msg('ENTRY OUT OF RANGE');FMS.crz=f(n);mcMsg('CRZ FL'+pd(FMS.crz,3)+' SET')},'GND TEMP',(destWind()?destWind().tC:'--')+'°',Cy),
   row('',FMS.crz?'<CRZ ALT → FCU':'',W,FMS.crz?()=>{ap.altT=FMS.crz*100/3.281;mcMsg('FCU ALT '+FMS.crz*100)}:null,'','INIT B>',W,()=>go('INITB'))]}},
 INITB(){const e=window.PAD_ETA&&PAD_ETA(depI(),st.tgt),trip=e?f(FMS.ffr*e.air):null,zfw=gw()-st.fuel;
  return{t:'INIT B',r:[row('ZFW/ZFWCG',(zfw/1000).toFixed(1)+'/28.0',Cy,null,'BLOCK',(st.fuel/1000).toFixed(1),Cy),row('TAXI','0.2',Cy,null,'TRIP/TIME',trip!=null?(trip/1000).toFixed(1)+'/'+pd(Math.floor(e.air/3600))+pd(f(e.air/60)%60):'---.-/----',G),
   row('RTE RSV/%','0.5/5.0',Cy,null,'FINAL/TIME','1.0/0030',Cy),row('TOW',((zfw+st.fuel-200)/1000).toFixed(1),G,null,'LW',trip!=null?((zfw+st.fuel-200-trip)/1000).toFixed(1):'---.-',G),
   row('PAX',String(st.pax|0),G,null,'EXTRA/TIME',trip!=null?((st.fuel-trip-1700)/1000).toFixed(1):'--.-',G),row('','<INIT A',W,()=>go('INIT'),'','',W)]}},
 'F-PLN'(){const L=wpts();if(L.length<2)return{t:'F-PLN',r:[row('','NO F-PLN',A),row('','(자유 비행/목적지 없음)',W),row('','',W),row('','',W),row('','',W),row('',' <INIT',W,()=>go('INIT'))]};
  const p=P.position;let ti=L.length-1;for(let i=1;i<L.length;i++){const a=L[i];const b=brgDist(a.x,a.z);if(b.d>400){const prev=L[i-1],seg=Math.hypot(a.x-prev.x,a.z-prev.z),rem=Math.hypot(a.x-p.x,a.z-p.z);if(rem<seg+300){ti=i;break}}}
  FMS.fo=Math.max(0,Math.min(FMS.fo,L.length-5));const R=[];for(let k=0;k<5;k++){const i=FMS.fo+k,w=L[i];if(!w){R.push(row('','',W));continue}
   const bd=brgDist(w.x,w.z),sp2=w.k==='dep'?'---':w.k==='dst'||w.k==='faf'?f(vspeeds().vls+5):f(ap.spdT*1.944);
   R.push(row(i===0?'FROM':i===ti?'TO  BRG'+pd(f(bd.b),3)+'° '+(bd.d/1852).toFixed(0)+'NM':(i<ti?'':(bd.d/1852).toFixed(0)+'NM'),w.n,i===ti?M:i<ti?W:G,null,i===0?'SPD/ALT':'',sp2+'/'+(w.a>=FMS.transAlt?' FL'+pd(f(w.a/100),3):String(f(w.a/10)*10).padStart(5,' ')),i===ti?M:G))}
  const e=efob();R.push(row('DEST   TIME',destRw().sn+'   '+clock(e.t),W,null,'DIST  EFOB',f(destD()/1852)+'  '+(e.f/1000).toFixed(1),W,()=>{FMS.fo+=4;if(FMS.fo>L.length-5)FMS.fo=0}));
  return{t:(st.air?'FROM ':'')+(RW[depI()]?RW[depI()].sn:'')+'     '+FMS.flt,r:R,scroll:L.length>5}},
 PERF(){const ph=phase(),v=vspeeds(),dw=destWind(),nx=()=>{FMS.ph=PHS[(PHS.indexOf(ph)+1)%PHS.length]},pv=()=>{FMS.ph=PHS[(PHS.indexOf(ph)+PHS.length-1)%PHS.length]},
  tail=row('',' <PHASE PREV',W,pv,'',FMS.ph?'AUTO PHASE>':'NEXT PHASE>',W,FMS.ph?()=>{FMS.ph=null}:nx);
  if(ph==='TO')return{t:'TAKE OFF RWY '+((window.ATCRunway&&ATCRunway.departure)?ATCRunway.departure(depI(),st.tgt).name:''),r:[row('V1',String(v.v1),Cy,null,'FLP RETR','F='+f(v.vr+20),G),row('VR',String(v.vr),Cy,null,'SLT RETR','S='+f(v.vr+40),G),
   row('V2',String(v.v2),Cy,null,'CLEAN','O='+f(v.vr+60),G),row('TRANS ALT',String(FMS.transAlt),Cy,()=>{const n=+take();if(!(n>=1000&&n<=18000))return msg('ENTRY OUT OF RANGE');FMS.transAlt=f(n/10)*10},'FLAPS/THS',(st.flap||0)+'/UP0.0',Cy,()=>{const n=+take();if(!(n>=0&&n<=3))return msg('FORMAT ERROR');let k=0;while(st.flap!==n&&k++<4)flap()}),
   row('THR RED/ACC',FMS.thrRed+'/'+FMS.acc,Cy,()=>{const m=/^(\d{3,5})?\/?(\d{3,5})?$/.exec(take());if(!m)return msg('FORMAT ERROR');if(m[1])FMS.thrRed=+m[1];if(m[2])FMS.acc=+m[2]},'FLEX TO TEMP',FMS.flex!=null?FMS.flex+'°':'[ ]°',FMS.flex!=null?Cy:A,()=>{const n=+take();if(!(n>=-20&&n<=70))return msg('ENTRY OUT OF RANGE');FMS.flex=f(n)}),tail]};
  if(ph==='CLB'||ph==='DES'||ph==='GA')return{t:ph==='CLB'?'CLB':ph==='DES'?'DES':'GO AROUND',r:[row('ACT MODE',ap.exp?'EXPEDITE':'MANAGED',G,null,'',ap.exp?'':'EXPEDITE>',W,()=>{try{fcuExp()}catch(e){}}),row('CI',String(FMS.ci),Cy),
   row('MANAGED','*'+f(ap.spdT*1.944)+'/.'+f(60+FMS.ci/10),G),row('PRESEL','[  ]',Cy,()=>{const n=+take();if(!(n>=100&&n<=350))return msg('ENTRY OUT OF RANGE');ap.spdT=n/1.944;mcMsg('SPD '+n+' KT SELECTED')},'',''),
   row('','',W,null,'V/S',f(st.v.y*196.85)+' FPM',G),tail]};
  if(ph==='CRZ'){const tdD=FMS.crz?(FMS.crz*100/3.281-(destRw()?destRw().el:0))/Math.tan(3/57.3):null;return{t:'CRZ',r:[row('ACT MODE','MANAGED',G,null,'CRZ',FMS.crz?'FL'+pd(FMS.crz,3):flTxt(ap.altT*3.281),Cy),row('CI',String(FMS.ci),Cy),
   row('MANAGED','*'+f(acT().crz*1.944)+'/.'+f(60+FMS.ci/10),G,()=>{ap.spdT=acT().crz;mcMsg('ECON SPD '+f(acT().crz*1.944))}),row('PRESEL','[  ]',Cy,()=>{const n=+take();if(!(n>=100&&n<=350))return msg('ENTRY OUT OF RANGE');ap.spdT=n/1.944},'DES CABIN RATE','-350FT/MN',Cy),
   row('',tdD?'T/D '+(Math.max(0,destD()-tdD)/1852).toFixed(0)+'NM':'',G,null,'',''),tail]}}
  // APPR
  const vapp=f(v.vls+Math.max(5,Math.min(15,(dw?Math.max(0,dw.hw):0)/3)));
  return{t:'APPR',r:[row('QNH',dw?String(dw.qnh):'----',Cy,null,'FLP RETR','F='+f(v.vr+20),G),row('TEMP',dw?dw.tC+'°':'---',Cy,null,'SLT RETR','S='+f(v.vr+40),G),
   row('MAG WIND',dw?pd(dw.dir,3)+'°/'+pd(dw.kt,3):'---°/---',Cy,null,'CLEAN','O='+f(v.vr+60),G),row('TRANS ALT',String(FMS.transAlt),Cy,null,'VAPP',String(vapp),Cy),
   row('BARO','MDA '+(FMS.mda!=null?FMS.mda:'[  ]'),FMS.mda!=null?Cy:A,()=>{const n=+take();if(!(n>=0&&n<=5000))return msg('ENTRY OUT OF RANGE');FMS.mda=f(n)},'LDG CONF',FMS.appConf==='FULL'?'CONF3 / *FULL':'*CONF3 / FULL',Cy,()=>{FMS.appConf=FMS.appConf==='FULL'?'3':'FULL'}),tail]}},
 PROG(){const ph=phase(),b=brgTo(),e=efob(),tg=destRw(),bd=tg?brgDist(tg.x,tg.z):{b:0,d:0},crz=FMS.crz?'FL'+pd(FMS.crz,3):flTxt(ap.altT*3.281),rec=f(Math.min(390,100+(1-gw()/((typeof EM!=='undefined'?EM:48000)*1.9))*400));
  return{t:ph+'  '+FMS.flt,r:[row('CRZ',crz,M,null,'REC MAX','FL'+pd(Math.max(100,rec),3),M),row('','<REPORT',W,()=>{try{ATCManager.request('FREQ_CHANGE')}catch(_){mcMsg('ATC NOT AVAIL')}},'',''),
   row('BRG / DIST TO',tg?pd(f(bd.b),3)+'° / '+(bd.d/1852).toFixed(1)+'NM':'---° /----',G,null,'TO',tg?tg.sn:'----',G),row('PREDICTIVE','GPS PRIMARY',G,null,'',''),
   row('REQUIRED  ESTIMATED','0.5NM    0.05NM',G,null,'ACCUR','HIGH',G),row('UTC  ETA',clock(e.t),G,null,'EFOB',(e.f/1000).toFixed(1),G)]}},
 FUEL(){const e=efob(),tg=destRw(),eta=window.PAD_ETA&&PAD_ETA(depI(),st.tgt);
  return{t:'FUEL PRED',r:[row('AT',tg?tg.sn:'----',G,null,'UTC  EFOB',clock(e.t)+'  '+(e.f/1000).toFixed(1),G),row('','',W,null,'',''),
   row('GW/CG',(gw()/1000).toFixed(1)+'/28.0',G,null,'FOB',(st.fuel/1000).toFixed(1)+' ('+f(st.fuel/FMAX*100)+'%)',G),row('FUEL FLOW',(FMS.ffr*3.6).toFixed(1)+' T/H',G,null,'RSV/%','0.5/5.0',Cy),
   row('FINAL/TIME','1.0/0030',Cy,null,'EXTRA/TIME',((e.f-1500)/1000).toFixed(1)+'/'+pd(f(Math.max(0,e.f-1500)/FMS.ffr/60/60))+pd(f(Math.max(0,e.f-1500)/FMS.ffr/60)%60),e.f<1500?A:G),
   row('',' <FUEL SYS '+(st.fsys?'ON':'OFF'),A,()=>fuelT(),'','BLOCK TIME '+(eta?pd(Math.floor(eta.block/3600))+pd(f(eta.block/60)%60):'----'),W)]}},
 RAD(){const t=st.tgt,tg=destRw(),ils=t!=null?(108.1+((t*7)%20)*.2).toFixed(2):'---.--',crs=360;
  return{t:'RADIO NAV',r:[row('VOR1/FREQ',FMS.vor?FMS.vor+'/'+(FMS.vorF||'---.--'):'[  ]/[  .  ]',Cy,()=>{const m=/^([A-Z]{2,4})?\/?(1[01]\d\.\d{1,2})?$/.exec(take());if(!m)return msg('FORMAT ERROR');if(m[1])FMS.vor=m[1];if(m[2])FMS.vorF=m[2]},'FREQ/VOR2','[  .  ]/[  ]',Cy),
   row('CRS','[ ]',Cy,null,'CRS','[ ]',Cy),row('ILS /FREQ',(tg?tg.sn.slice(0,3)+'I':'---')+'/'+ils,M,null,'','',W),row('CRS',pd(crs,3)+'°',M,null,'',''),
   row('ADF1/FREQ','[  ]/[    ]',Cy,null,'',ap.appr?'APPR ARMED':'APPR ARM>',ap.appr?G:W,()=>appr()),row('',' <MENU',W,()=>go('MENU'))]}},
 ATCC(){const T=window.ATCData,on=T&&T.on,fqs=()=>{try{const q=T.freqOf(T.station,T.airport);return q?q.toFixed(3):''}catch(e){return''}},rq=k=>()=>{if(!window.ATCManager)return mcMsg('ATC NOT AVAIL');if(!on)return mcMsg('ATC OFF');const r=ATCManager.request(k);mcMsg(r&&r.ok?'REQUEST SENT':'REQUEST REJECTED')};
  return{t:'ATC COMM',r:[row(on?(T.station||'')+' '+fqs():'ATC OFF',' <PUSHBACK',W,rq('PUSHBACK'),'','WX BRIEF>',W,rq('WX_BRIEF')),
   row('',' <TAXI',W,rq('TAXI'),'','TAXI TO GATE>',W,rq('TAXI_IN')),row('',' <READY DEP',W,rq('TAKEOFF'),'','CLIMB>',W,rq('CLIMB')),
   row('',' <LANDING',W,rq('LANDING'),'','FREQ CHG>',W,rq('FREQ_CHANGE')),row('STATE',T&&T.state?String(T.state):'----',G,null,'',''),row('',' <MENU',W,()=>go('MENU'),'','SYS>',W,()=>go('SYS'))]}},
 SEC(){const AI=window.AICE||{};return{t:'ENG / ANTI ICE',r:[row('ENG 1',st.cut[0]?' <START':' <SHUT DOWN',st.cut[0]?A:G,()=>engT(0),'ENG ANTI ICE',(AI.eng?'ON':'OFF')+'>',AI.eng?G:W,()=>AI.tog&&AI.tog('eng')),
   row('ENG 2',st.cut[1]?' <START':' <SHUT DOWN',st.cut[1]?A:G,()=>engT(1),'WING ANTI ICE',(AI.wing?'ON':'OFF')+'>',AI.wing?G:W,()=>AI.tog&&AI.tog('wing')),
   row('N1',f(st.n1[0]*100)+'% / '+f(st.n1[1]*100)+'%',G,null,'WIPER',(typeof WPN!=='undefined'?WPN[WPM]:'')+'>',W,()=>{try{wpCycle()}catch(e){}}),
   row('ICE',AI.ice!=null?f(AI.ice*100)+'%':'--',AI.ice>.35?A:G,null,'WX',window.WXP?WXP.TYPES[WXP.here().k].en.toUpperCase()||'CLEAR':'',G),row('','',W),row('',' <MENU',W,()=>go('MENU'))]}}
};
function go(p){MC.pg=p;FMS.fo=0}
window.mcRows=mcRows=function(){const pg=MC.pg==='ATC'?'ATCC':MC.pg;
 if(pg==='AP'){MC.pg='INIT';const r=P0();MC.pg='AP';r.t='AP / FCU';return r}
 if(pg==='SYS'){MC.pg='ATC';const r=P0();MC.pg='SYS';r.t='SYSTEM';return r}
 if(PAGES[pg]){try{return PAGES[pg]()}catch(e){console.warn('[MCDU]',e);return{t:pg,r:[row('','PAGE ERROR',A),row('','',W),row('','',W),row('','',W),row('','',W),row('',' <MENU',W,()=>go('MENU'))]}}}
 if(pg==='MENU'||!['DIR','AIRPT','DATA'].includes(pg))return PAGES.MENU();return P0()};
// LSK: 스크래치패드 값이 있는데 입력 불가 필드면 NOT ALLOWED
const lsk0=mcLsk;window.mcLsk=mcLsk=function(side,k){if(typeof PWR!=='undefined'&&!PWR.ok)return;const r=mcRows().r[k];if(r&&!(side?r.rf:r.lf)&&MC.sp.trim()){mcMsg('NOT ALLOWED');return}/* 원본 mcLsk 는 mcRows()[k] 를 읽어 LSK 가 동작하지 않던 버그 → 여기서 직접 처리 */const fn=r&&(side?r.rf:r.lf);if(fn){fn();drawMCDU()}ovRender()};
const key0=mcKey;window.mcKey=mcKey=function(t,fn){if(fn&&t!==MC.pg)FMS.fo=0;const r=key0(t,fn);ovRender();return r};

/* ---- 3D 화면 그리기: 작은 라벨(ls/rs) 지원 ---- */
window.drawMCDU=drawMCDU=function(){const m=typeof MCDR!=='undefined'&&MCDR;if(!m||typeof RW=='undefined'||!st||!st.v)return;const g=m.g,pg=mcRows(),now=performance.now();if(MC.msg&&now>MC.mt)MC.msg='';
 g.fillStyle='#14181b';g.fillRect(0,0,256,192);g.fillStyle='#020503';g.fillRect(18,14,220,166);g.strokeStyle='#000';g.lineWidth=4;g.strokeRect(18,14,220,166);
 g.strokeStyle='#4a545b';g.lineWidth=3;g.beginPath();g.moveTo(2,192);g.lineTo(2,2);g.lineTo(254,2);g.lineTo(254,192);g.stroke();
 if(typeof PWR!=='undefined'&&!PWR.ok){m.t.needsUpdate=true;return}
 g.font='bold 11px monospace';g.textAlign='center';g.fillStyle='#fff';g.fillText(pg.t.slice(0,30),128,25);if(pg.scroll){g.fillStyle='#fff';g.fillText('↓↑',224,25)}
 for(let k=0;k<6;k++){const r=pg.r[k];g.fillStyle='#59636b';g.fillRect(4,32+k*24,10,12);g.fillRect(242,32+k*24,10,12);if(!r)continue;const y=43+k*24;
  g.font='8px monospace';g.fillStyle='#e8e8e8';if(r.ls){g.textAlign='left';g.fillText(r.ls,22,y-11)}if(r.rs){g.textAlign='right';g.fillText(r.rs,234,y-11)}
  g.font='bold 11px monospace';if(r.l){g.textAlign='left';g.fillStyle=r.lc;g.fillText(r.l,22,y)}if(r.r){g.textAlign='right';g.fillStyle=r.rc;g.fillText(r.r,234,y)}}
 g.textAlign='left';g.font='bold 11px monospace';if(MC.msg){g.fillStyle='#ffb020';g.fillText(MC.msg,22,176)}else{g.fillStyle='#fff';g.fillText(MC.sp?MC.sp+(now%900<450?'_':' '):'',22,176)}
 m.t.needsUpdate=true};
setInterval(()=>{try{if(typeof cm!=='undefined'&&cm===1)drawMCDU()}catch(e){}},1000);

/* ---- 전체 화면 MCDU (태블릿형 오버레이) ---- */
const ov=document.createElement('div');ov.id='mcX';ov.hidden=true;
const FK=[['DIR','DIR'],['PROG','PROG'],['PERF','PERF'],['INIT','INIT'],['DATA','DATA'],['F-PLN','F-PLN'],['RAD','RAD<br>NAV'],['FUEL','FUEL<br>PRED'],['SEC','SEC<br>F-PLN'],['ATCC','ATC<br>COMM'],['MENU','MCDU<br>MENU'],['AIRPT','AIR<br>PORT']];
const KEYS='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat(['SP','/','OVFY','CLR']);
ov.innerHTML='<div class="dev"><div class="top"><b>MCDU</b><small>더블클릭/더블탭으로 열기 · Esc 닫기 · 키보드로 입력</small><button data-k="x" aria-label="닫기"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
 '<div class="mid"><div class="lsk">'+[0,1,2,3,4,5].map(i=>'<button data-l="0'+i+'"></button>').join('')+'</div><div class="scr" id="mcScr"></div><div class="lsk">'+[0,1,2,3,4,5].map(i=>'<button data-l="1'+i+'"></button>').join('')+'</div></div>'+
 '<div class="fk">'+FK.map(k=>'<button data-p="'+k[0]+'">'+k[1]+'</button>').join('')+'<button data-k="UP">▲</button><button data-k="DN">▼</button></div>'+
 '<div class="kb"><div class="num">'+['1','2','3','4','5','6','7','8','9','.','0','+/-'].map(k=>'<button data-k="'+k+'">'+k+'</button>').join('')+'</div><div class="alp">'+KEYS.map(k=>'<button data-k="'+k+'"'+(k==='CLR'?' class="clr"':'')+'>'+k+'</button>').join('')+'</div></div></div>';
document.body.appendChild(ov);
['pointerdown','touchstart','mousedown','wheel'].forEach(t=>ov.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function ovRender(){if(ov.hidden)return;const sc=$('mcScr');if(typeof PWR!=='undefined'&&!PWR.ok){sc.innerHTML='<div class="off">'+(PWR.on?'SELF TEST…':'NO POWER<br><small>BAT 1·2 또는 GPU/엔진 전원을 켜세요</small>')+'</div>';return}
 const pg=mcRows(),now=performance.now();if(MC.msg&&now>MC.mt)MC.msg='';
 let h='<div class="t">'+esc(pg.t)+(pg.scroll?'<span>↓↑</span>':'')+'</div>';
 for(let k=0;k<6;k++){const r=pg.r[k]||{};h+='<div class="ln s"><span>'+esc(r.ls||'')+'</span><span>'+esc(r.rs||'')+'</span></div><div class="ln"><span style="color:'+(r.lc||W)+'">'+esc(r.l||'')+'</span><span style="color:'+(r.rc||W)+'">'+esc(r.r||'')+'</span></div>'}
 h+='<div class="sp'+(MC.msg?' m':'')+'">'+esc(MC.msg||MC.sp)+(MC.msg?'':'<i></i>')+'</div>';if(sc._h!==h){sc._h=h;sc.innerHTML=h}}
function press(k){if(k==='x')return close();if(k==='UP'){FMS.fo=Math.max(0,FMS.fo-1);return ovRender()}if(k==='DN'){FMS.fo++;return ovRender()}
 if(k==='OVFY')return;if(k==='CLR'&&!MC.sp&&MC.msg){MC.msg='';return ovRender()}mcKey(k);try{snd&&snd.click&&snd.click()}catch(e){}}
ov.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.l){mcLsk(+b.dataset.l[0],+b.dataset.l[1]);return}if(b.dataset.p){mcKey(b.dataset.p,1);return}if(b.dataset.k)press(b.dataset.k)});
function onKey(e){if(ov.hidden)return;const k=e.key;if(k==='Escape'){close();e.preventDefault();e.stopImmediatePropagation();return}
 if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;let t=null;
 if(/^[a-z0-9]$/i.test(k))t=k.toUpperCase();else if(k==='.'||k==='/')t=k;else if(k===' ')t='SP';else if(k==='Backspace')t='CLR';else if(k==='Delete')t='DEL';else if(k==='-'||k==='+')t='+/-';
 else if(k==='ArrowUp')t='UP';else if(k==='ArrowDown')t='DN';else if(/^F([1-9]|1[0-2])$/.test(k)){mcKey(FK[+k.slice(1)-1][0],1);e.preventDefault();e.stopImmediatePropagation();return}
 if(t){press(t);e.preventDefault()}e.stopImmediatePropagation()}
addEventListener('keydown',onKey,true);addEventListener('keyup',e=>{if(!ov.hidden)e.stopImmediatePropagation()},true);
let iv=0;function open(){ov.hidden=false;BTN.classList.add('on');ovRender();clearInterval(iv);iv=setInterval(ovRender,500)}
function close(){ov.hidden=true;BTN.classList.remove('on');clearInterval(iv)}
window.MCDUX={open,close,toggle:()=>ov.hidden?open():close(),FMS};

/* ---- 상단 메뉴 버튼 ---- */
const BTN=document.createElement('button');BTN.id='tbmc';BTN.textContent='MCDU';BTN.title='MCDU 전체 화면 (콕핏 MCDU 더블클릭으로도 열림)';BTN.onclick=()=>MCDUX.toggle();
{const tb=$('tb'),ref=$('tbt');if(tb)ref?tb.insertBefore(BTN,ref):tb.appendChild(BTN)}

/* ---- 콕핏 MCDU 화면 더블클릭/더블탭 → 전체 화면 ---- */
let lastTap=0;const dbl=()=>{const n=performance.now();if(n-lastTap<450){lastTap=0;open()}else lastTap=n};
const hot0=mcduHot;window.mcduHot=mcduHot=function(c,add){hot0(c,add);try{const Wd=.15/256,H=.2578/440;c.MC.forEach(pl=>{const gm=pl.parent,o=add(gm,0,0,.003,.05,.05,'MCDU 화면 — 더블클릭(더블탭)하면 전체 화면',dbl);o.geometry.dispose();o.geometry=new THREE.PlaneGeometry(220*Wd,150*H);o.position.set((128-128)*Wd,(220-97)*H,.003)})}catch(e){console.warn('[MCDU] hot',e)}};
// 이미 만들어진 콕핏이면 지금 추가
try{if(typeof CK!=='undefined'&&CK&&CK.MC&&CK.hs){/* 다음 빌드(시작/리셋) 때 자동 적용 */}}catch(e){}
addEventListener('dblclick',e=>{if(typeof ckPick!=='function'||ov.hidden===false)return;const h=ckPick(e);if(h&&/^MCDU/.test(h.object.userData.label||''))open()});
console.info('[MCDU] ready');
})();

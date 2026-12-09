/* 기체 편집기: 기체 선택 화면(#acp)에 '기체 편집' 모드를 붙인다.
   화면 구성(편집 중): 가운데 = 큰 화면(기체 3D / 풍동 시각화 탭), 왼쪽 = 작은 옵션, 오른쪽 = 성능 팝업(항력계수·최고속도 등).
   - 기본 기종을 골라 엔진(1~4발, 터보팬/터보프롭), 날개, 윙렛, 꼬리, 동체(지름·길이·기수/꼬리 모양·재질·색), 좌석을 고치고
     3D 미리보기로 바로 확인, 슬롯(최대 CUSMAX개)에 저장한다. 저장분은 기체 목록에 기종으로 들어간다.
   - 형상 데이터/계산은 js/core/05-aircraft.js (SPD, makeEng, customType, aeroOf, perfOf), 미리보기는 09 의 acHook, 풍동은 88-windtunnel.js(WT). */
(function(){'use strict';
if(typeof ACT==='undefined'||typeof customType!=='function'||!window.acHook||!document.getElementById('acp'))return;
const $=id=>document.getElementById(id),acp=$('acp'),tst=m=>{try{toast(m)}catch(e){}};
const nDef=()=>{const i=ACT.findIndex(t=>t.cus);return i<0?ACT.length:i};
const FMN=['도장 (기본)','복합재 (무광)','연마 알루미늄','광택 도장','티타늄'];
const FCOL=[['기본(흰색)',null],['아이보리',0xf1ead6],['은색',0xcfd5db],['연청색',0xc9dcee],['연회색',0xb8bec4],['진회색',0x6b737b],['빨강',0xc0392b],['파랑',0x1f5fa8],['초록',0x2e8b57],['노랑',0xe8b923]];
const style=document.createElement('style');style.textContent=`
#acp.ed{background:#050c16;display:grid;grid-template-columns:262px minmax(0,1fr);gap:10px}
#acp.ed #acL,#acp.ed #acI,#acp.ed #acB{display:none}
#aed{display:none;flex-direction:column;gap:2px;overflow:auto;font-size:11px;padding-right:3px;min-height:0}
#acp.ed #aed{display:flex}
#aed details{border-bottom:1px solid #ffffff1c}
#aed summary{cursor:pointer;padding:6px 2px;font-size:12px;font-weight:700;color:#8fd3ff;list-style:none;display:flex;justify-content:space-between}
#aed summary::after{content:'+';opacity:.6}#aed details[open] summary::after{content:'-'}
#aed summary::-webkit-details-marker{display:none}
#aed .bd{display:flex;flex-direction:column;gap:3px;padding:0 0 7px}
#aed label{display:flex;flex-direction:row;align-items:center;gap:6px;justify-content:space-between;text-align:left;margin:0;font-size:11px}
#aed label span{flex:0 0 78px;color:#cfe6f5;font-size:11px;line-height:1.15}
#aed input[type=range]{flex:1;min-width:0;height:18px;margin:0}
#aed output{flex:0 0 34px;text-align:right;color:#8fd3ff;font-size:11px}
#aed input[type=checkbox]{width:18px;height:18px;margin:0}
#menu #aed select,#aed select,#aed input[type=text]{flex:1;min-width:0;font-size:11px;padding:3px 4px;border-radius:6px;background:#0b1a2a;color:#fff;border:1px solid var(--ln)}
#aed .bt{display:flex;gap:5px;flex-wrap:wrap;position:sticky;bottom:0;background:#050c16f2;padding:6px 0 2px;margin-top:auto}#aed .bt button{flex:1 1 40%;font-size:12px!important;padding:7px 4px!important}
#acp.ed #acR{display:flex;flex-direction:column;min-width:0;min-height:0;overflow:hidden}
#acp.ed #acV{flex:1;min-height:0;display:flex;flex-direction:column;gap:6px;padding:6px}
#aTb{display:flex;flex-wrap:wrap;gap:5px;align-items:center;font-size:11px}
#aTb button{font-size:12px!important;padding:5px 11px!important;border-radius:99px!important;background:#0f1b27!important;border:1px solid var(--ln)!important}
#aTb button.on{background:#1b4d73!important;border-color:#5fb4ea!important}
#aTb label{display:flex;flex-direction:row;align-items:center;gap:4px;color:#cfe6f5;margin:0}
#aTb select{font-size:11px;padding:3px 4px;width:auto;flex:none}
#aTb input[type=range]{width:90px}
#aTb .sp{flex:1}
#aSt{position:relative;flex:1;min-height:240px}
#acp.ed #acC{position:absolute;inset:0;width:100%;height:100%;border-radius:8px}
#aep{position:absolute;top:8px;right:8px;width:214px;max-height:calc(100% - 16px);overflow:auto;background:rgba(7,16,27,.93);border:1px solid #2c4a60;border-radius:10px;padding:8px 10px;font-size:11px;color:#dbeaf5;z-index:3;box-shadow:0 6px 20px #0008;text-align:left}
#aep[hidden]{display:none}
#aep h5{margin:8px 0 3px;font-size:11px;color:#8fd3ff;letter-spacing:.03em}#aep h5:first-child{margin-top:0}
#aep .r{display:flex;justify-content:space-between;gap:8px;padding:2px 0;border-bottom:1px solid #ffffff10}
#aep .r b{color:#fff;font-weight:700;text-align:right}
#aep .big{font-size:17px;font-weight:800;color:#7fd4ff}
#aep .bar{height:4px;border-radius:3px;background:#ffffff1c;margin:3px 0 1px;overflow:hidden}#aep .bar i{display:block;height:100%;background:#4fb4f0}
#aep summary{cursor:pointer;color:#8fd3ff;font-weight:700;padding:4px 0;font-size:11px}#aep small{display:block;opacity:.65;line-height:1.35;margin-top:3px}
@media(max-width:640px){#acp.ed{grid-template-columns:1fr;grid-template-rows:minmax(0,52vh) minmax(0,1fr)}#acp.ed #acR{order:-1}#aep{width:190px}}`;
document.head.appendChild(style);
const P=document.createElement('div');P.id='aed';acp.insertBefore(P,$('acR'));
// 가운데 큰 화면: 툴바 + 스테이지(3D 캔버스, 풍동 캔버스, 성능 팝업)
const V=$('acV'),C=$('acC'),Tb=document.createElement('div'),St=document.createElement('div'),Pp=document.createElement('div');
Tb.id='aTb';St.id='aSt';Pp.id='aep';V.insertBefore(Tb,V.firstChild);V.insertBefore(St,Tb.nextSibling);St.appendChild(C);St.appendChild(Pp);
if(window.WT)WT.init(St);
let ED=null,tm=0,tab='body',popOpen=true,fkPct=1,fkInfo='',fkT=0,fkKey='',wtT=0,popT=0;
const clone=o=>JSON.parse(JSON.stringify(o));
const fromBase=b=>{const B=ACT[b],SP=specOf(B),e=B.eng||engLayout(B);
 return{name:'MY-'+(CUS.length+1),base:b,livery:0,spec:clone(SP),eng:{n:e.length,kind:e.some(x=>x.kind==='prop')?'prop':'fan',mount:e.every(x=>x.mount==='fuse')?'fuse':'wing',sc:B.e,tm:1},seats:B.px[1]}};
// ---- 성능 팝업 ----
const f1=(v,d)=>(+v).toFixed(d),kmh=v=>Math.round(v*3.6)+' km/h ('+Math.round(v*1.944)+' kt)';
const row=(k,v)=>'<div class="r"><span>'+k+'</span><b>'+v+'</b></div>';
function pop(){if(popT)return;popT=setTimeout(()=>{popT=0;popNow()},150)}
function popNow(){if(!ED||!Pp)return;const t=ACT[ED.idx];if(!t)return;let p;try{p=perfOf(t)}catch(e){return}
 const a=acStats(t),w=window.WT&&WT.res,wv=window.WT&&WT.vis&&w&&w.view,s=ED.cfg.spec;let h='';
 if(wv){h+='<h5>풍동 해석 (2D LBM)</h5>';
  if(w.view==='wing')h+=row('양력 계수 Cl','<span class="big">'+(w.ready<.5?'계산 중':f1(w.cl,2))+'</span>')+row('항력 계수 Cd','<span class="big">'+(w.ready<.5?'계산 중':f1(w.cd,3))+'</span>')+row('Cl / Cd',w.cd>0&&w.ready>=.5?f1(w.cl/w.cd,1):'-')+row('두께비 t/c',f1((w.tc||0)*100,1)+' %')+row('코드',f1(w.chord||0,2)+' m');
  else h+=row(w.view==='top'?'Cd (평면 투영)':'Cd (측면 투영)','<span class="big">'+(w.ready<.5?'계산 중':f1(w.cd,3))+'</span>')+row('투영 높이',f1(w.wid||0,1)+' m')+row('전장',f1(w.len||0,1)+' m');
  h+=row('레이놀즈수 (해석)',Math.round(w.re||0))+'<div class="bar"><i style="width:'+Math.round((w.ready||0)*100)+'%"></i></div><small>'+((w.ready||0)<1?'흐름이 안정되는 중... '+Math.round((w.ready||0)*100)+'%':'안정화됨 (값은 계속 평균)')+'</small>'}
 h+='<h5>항력 계수 (비행 모델)</h5>'+row('영양력 항력 CD0','<span class="big">'+f1(p.CD0,4)+'</span>')+row('유도항력 계수 k','<b>'+f1(p.CDI,4)+'</b>')+row('최대 양항비 L/D','<b>'+f1(p.LDmax,1)+'</b>');
 h+='<h5>속도</h5>'+row('최고속도 (해면)','<span class="big">'+kmh(p.vmax0)+'</span>')+row('최고속도 (10 km)',kmh(p.vmax10))+row('실속 (플랩 전개)',kmh(p.vsFull))+row('실속 (깨끗한 형상)',kmh(p.vsClean));
 h+='<h5>동체 항력 보정 (CFD)</h5>'+(s.fn===1&&s.tf===1?row('기준 형상','x1.00'):row('Cd 비 (현재/기준)','x'+f1(s.fk,2))+(fkPct<1?'<div class="bar"><i style="width:'+Math.round(fkPct*100)+'%"></i></div><small>기준 형상과 비교하는 해석 중... '+Math.round(fkPct*100)+'%</small>':'<small>'+(fkInfo||'')+'</small>'));
 h+='<details><summary>기체 제원</summary>'+row('운항 중량',f1(p.m/1000,1)+' t')+row('총 추력',f1(p.thrust/1000,0)+' kN')+row('추력/중량',f1(p.TW,2))+row('날개 면적',f1(p.WA,0)+' m2')+row('날개폭',f1(p.span,1)+' m')+row('종횡비',f1(p.AR,1))+row('엔진 / 좌석',a.n+'발 / '+t.px[1]+'석')+'</details>';
 h+='<small>해석은 낮은 레이놀즈수의 2D 격자볼츠만 계산이라 절대값은 실기체와 다르며, 모양을 바꿨을 때의 상대 비교용이다. 최고속도 등은 이 게임의 비행 모델 기준이다.</small>';
 const keep=Pp.querySelector('details');const open=keep&&keep.open;Pp.innerHTML=h;if(open){const d=Pp.querySelector('details');if(d)d.open=true}}
// ---- 상단 툴바: 탭 + 풍동 옵션 + 성능 버튼 ----
function toolbar(){const tabs=[['body','기체'],['side','풍동: 측면'],['top','풍동: 평면'],['wing','풍동: 날개 단면']],w=window.WT;
 let h=tabs.map(([k,n])=>'<button data-t="'+k+'" class="'+(tab===k?'on':'')+'"'+(k!=='body'&&!w?' disabled':'')+'>'+n+'</button>').join('');
 if(tab!=='body'&&w){h+='<label>표시<select id="aFl"><option value="speed"'+(WT.field==='speed'?' selected':'')+'>속도</option><option value="vort"'+(WT.field==='vort'?' selected':'')+'>와도</option><option value="pres"'+(WT.field==='pres'?' selected':'')+'>압력</option></select></label><label><input type="checkbox" id="aSm"'+(WT.streams?' checked':'')+'>유선</label>';
  if(tab==='wing')h+='<label>받음각<input type="range" id="aAo" min="-4" max="16" step="1" value="'+WT.aoa+'"><output id="aAoV">'+WT.aoa+'</output></label><label>스팬 위치<input type="range" id="aEt" min="0" max="1" step="0.05" value="'+WT.eta+'"><output id="aEtV">'+Math.round(WT.eta*100)+'%</output></label>'}
 h+='<span class="sp"></span><button id="aPp" class="'+(popOpen?'on':'')+'">성능</button>';Tb.innerHTML=h;
 Tb.querySelectorAll('button[data-t]').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
 const q=id=>$(id);if(q('aFl'))q('aFl').onchange=e=>WT.setOpt({field:e.target.value});if(q('aSm'))q('aSm').onchange=e=>WT.setOpt({streams:e.target.checked});
 if(q('aAo'))q('aAo').oninput=e=>{q('aAoV').textContent=e.target.value;WT.setOpt({aoa:+e.target.value})};
 if(q('aEt'))q('aEt').oninput=e=>{q('aEtV').textContent=Math.round(e.target.value*100)+'%';WT.setOpt({eta:+e.target.value})};
 q('aPp').onclick=()=>{popOpen=!popOpen;Pp.hidden=!popOpen;q('aPp').classList.toggle('on',popOpen)}}
function setTab(t){tab=t;if(window.WT){WT.type=()=>ED&&ACT[ED.idx];if(t==='body')WT.show(false);else{WT.view=t;WT.show(true);WT.setView(t)}}C.style.visibility=t==='body'?'visible':'hidden';toolbar();pop()}
if(window.WT)WT.on=()=>pop();
// ---- 적용(미리보기 갱신) ----
const apply=(now,noFk)=>{clearTimeout(tm);const go=()=>{if(!ED)return;const c=ED.cfg;c.eng.n=Math.max(1,Math.min(4,c.eng.n));
  if(c.eng.mount==='fuse'&&!(c.eng.n===2&&c.eng.kind==='fan'))c.eng.mount='wing';
  {const cap=seatCap(c);if(c.seats>cap){c.seats=cap;const e=$('aeSt');if(e){e.max=cap;e.value=cap;e.nextSibling.textContent=cap}}}
  const t=customType(c);t.al=[c.livery%ACL.length,(c.livery+1)%ACL.length];ACT[ED.idx]=t;
  const k=ED.idx*2;acHook.refresh(k);if(acHook.K()!==k)acHook.sel(k);if(!noFk)fkCheck();pop();
  if(tab!=='body'&&window.WT){clearTimeout(wtT);wtT=setTimeout(()=>WT.refresh(),300)}};
 if(now)go();else tm=setTimeout(go,220)};
function fkCheck(){if(!window.WT||!ED)return;const s=ED.cfg.spec,key=s.fn+'/'+s.tf;if(key===fkKey)return;fkKey=key;clearTimeout(fkT);
 if(s.fn===1&&s.tf===1){s.fk=1;fkPct=1;fkInfo='';return}
 fkPct=0;s.fk=1;fkT=setTimeout(()=>{if(!ED)return;const sp=ED.cfg.spec;WT.fuseFk(sp,(fk,a,b)=>{if(!ED||ED.cfg.spec!==sp||key!==sp.fn+'/'+sp.tf)return;sp.fk=fk;fkPct=1;fkInfo=a!=null?'단면 Cd '+f1(a,2)+' / 기준 '+f1(b,2)+' (항력 반영됨)':'';apply(1,1)},p=>{fkPct=p;pop()})},700)}
const SL=[['wing','날개',[['ws','길이',.6,1.5,.01],['wc','코드(폭)',.5,1.5,.01],['wtp','날개끝 폭 비',.3,1.3,.01],['wth','두께',.6,1.6,.01],['wsw','후퇴각',-.1,.6,.01],['wd','상반각',-.1,.15,.005],['wy','날개 높이',-.15,1.5,.01],['wz','앞뒤 위치',-1,1,.02]]],
 ['wl','윙렛',[['wlh','높이',.4,1.8,.02]]],
 ['tail','꼬리',[['hs','수평꼬리 길이',.5,1.6,.01],['hc','수평꼬리 폭',.5,1.5,.01],['hd','수평꼬리 상반각',-.1,.3,.01],['vs','수직꼬리 높이',.6,1.6,.01],['vc','수직꼬리 폭',.6,1.5,.01]]],
 ['fus','동체',[['fd','지름',.7,1.4,.01],['fl','길이',.7,1.4,.01],['fn','기수 둥글기',.85,1.5,.01],['tf','꼬리 둥글기',.7,1.4,.01],['gx','주기어 간격',1,3,.05]]]];
const build=()=>{const c=ED.cfg,s=c.spec,e=c.eng;
 const rg=(id,l,v,a,b,st)=>'<label><span>'+l+'</span><input type="range" id="'+id+'" min="'+a+'" max="'+b+'" step="'+st+'" value="'+v+'"><output>'+(+v).toFixed(2)+'</output></label>';
 const sec=(t,body,open)=>'<details'+(open?' open':'')+'><summary>'+t+'</summary><div class="bd">'+body+'</div></details>';
 let h=sec('기본','<label><span>이름</span><input type="text" id="aeN" maxlength="16" value="'+c.name.replace(/"/g,'')+'"></label>'
  +'<label><span>기본 기체</span><select id="aeB">'+ACT.slice(0,nDef()).map((t,i)=>'<option value="'+i+'"'+(i===c.base?' selected':'')+'>'+t.n+'</option>').join('')+'</select></label>'
  +'<label><span>항공사 도장</span><select id="aeL">'+ACL.map((l,i)=>'<option value="'+i+'"'+(i===c.livery?' selected':'')+'>'+l.n+'</option>').join('')+'</select></label>'
  +(()=>{const cap=seatCap(c);c.seats=Math.min(c.seats||cap,cap);return'<label><span>좌석 수</span><input type="range" id="aeSt" min="2" max="'+cap+'" step="1" value="'+c.seats+'"><output>'+c.seats+'</output></label>'})(),1);
 h+=sec('엔진','<label><span>개수</span><select id="aeEn">'+[1,2,3,4].map(n=>'<option'+(n===e.n?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'
  +'<label><span>종류</span><select id="aeEk"><option value="fan"'+(e.kind==='fan'?' selected':'')+'>터보팬</option><option value="prop"'+(e.kind==='prop'?' selected':'')+'>터보프롭</option></select></label>'
  +'<label><span>장착</span><select id="aeEm"><option value="wing"'+(e.mount==='wing'?' selected':'')+'>날개</option><option value="fuse"'+(e.mount==='fuse'?' selected':'')+'>동체 후방(2발 팬)</option></select></label>'
  +rg('aeEs','엔진 크기',e.sc,.4,1.5,.01)+rg('aeEt','출력 배율',e.tm,.4,2.2,.01),1);
 for(const[k,n,L]of SL){let b='';if(k==='wl')b+='<label><span>윙렛 사용</span><input type="checkbox" id="aeWl"'+(s.wl?' checked':'')+'></label>';
  if(k==='tail')b+='<label><span>T형 꼬리</span><input type="checkbox" id="aeTt"'+(s.tt?' checked':'')+'></label>';
  for(const[key,l,a,bb,st]of L)b+=rg('ae_'+key,l,s[key],a,bb,st);
  if(k==='fus')b+='<label><span>동체 재질</span><select id="aeFm">'+FMN.map((m,i)=>'<option value="'+i+'"'+(i===s.fm?' selected':'')+'>'+m+'</option>').join('')+'</select></label><label><span>동체 색</span><select id="aeFc">'+FCOL.map((q,i)=>'<option value="'+i+'"'+(q[1]===s.fc?' selected':'')+'>'+q[0]+'</option>').join('')+'</select></label>';
  h+=sec(n,b,0)}
 h+='<div class="bt"><button id="aeSv">저장</button><button id="aeGo">저장하고 출발</button><button id="aeDl">삭제</button><button id="aeCn">닫기</button><button id="aeCp">공유 코드 복사</button><button id="aeIm">코드 불러오기</button></div>';
 const keep=[...P.querySelectorAll('details')].map(d=>d.open);P.innerHTML=h;if(keep.length)P.querySelectorAll('details').forEach((d,i)=>{if(i<keep.length)d.open=keep[i]});wire()};
function wire(){const c=ED.cfg,s=c.spec,e=c.eng,q=id=>$(id);
 q('aeN').oninput=ev=>{c.name=ev.target.value.trim()||'커스텀'};
 q('aeB').onchange=ev=>{const n=c.name,l=c.livery,f=fromBase(+ev.target.value);f.name=n;f.livery=l;ED.cfg=f;fkKey='';fkCheck();build();apply(1)};
 q('aeL').onchange=ev=>{c.livery=+ev.target.value;apply(1)};
 q('aeSt').oninput=ev=>{c.seats=+ev.target.value;ev.target.nextSibling.textContent=c.seats;apply()};
 q('aeEn').onchange=ev=>{e.n=+ev.target.value;build();apply(1)};
 q('aeEk').onchange=ev=>{e.kind=ev.target.value;build();apply(1)};
 q('aeEm').onchange=ev=>{e.mount=ev.target.value;apply(1)};
 q('aeEs').oninput=ev=>{e.sc=+ev.target.value;ev.target.nextSibling.textContent=e.sc.toFixed(2);apply()};
 q('aeEt').oninput=ev=>{e.tm=+ev.target.value;ev.target.nextSibling.textContent=e.tm.toFixed(2);apply()};
 for(const[,,L]of SL)for(const[key]of L)q('ae_'+key).oninput=ev=>{s[key]=+ev.target.value;ev.target.nextSibling.textContent=s[key].toFixed(2);apply()};
 q('aeWl').onchange=ev=>{s.wl=ev.target.checked?1:0;apply(1)};
 q('aeTt').onchange=ev=>{s.tt=ev.target.checked?1:0;apply(1)};
 q('aeFm').onchange=ev=>{s.fm=+ev.target.value;apply(1)};
 q('aeFc').onchange=ev=>{s.fc=FCOL[+ev.target.value][1];apply(1)};
 q('aeSv').onclick=()=>save(0);q('aeGo').onclick=()=>save(1);
 q('aeDl').onclick=()=>{if(ED.slot>=0&&confirm('이 기체를 삭제할까요?')){CUS.splice(ED.slot,1);cusSave();close(1)}else close(0)};
 q('aeCn').onclick=()=>close(0);
 q('aeCp').onclick=()=>shareCopy();q('aeIm').onclick=()=>shareLoad();
 q('aeDl').style.display=ED.slot>=0?'':'none'}
/* 공유 코드: 형상을 짧은 글자열로 만들어 복사/붙여넣기 (다른 사람·다른 기기와 기체 주고받기). 불러올 때는 모든 값을 슬라이더 범위로 보정 */
const SHP='FSAC1:';
function shareEnc(c){const o={n:c.name,b:c.base,l:c.livery,t:c.seats,s:c.spec,e:c.eng};return SHP+btoa(unescape(encodeURIComponent(JSON.stringify(o))))}
function shareDec(txt){const m=String(txt||'').trim();if(m.indexOf(SHP)!==0)throw 0;const o=JSON.parse(decodeURIComponent(escape(atob(m.slice(SHP.length)))));
 const nb=nDef(),b=Math.max(0,Math.min(nb-1,o.b|0)),f=fromBase(b),rng={};for(const[,,L]of SL)for(const[k,,lo,hi]of L)rng[k]=[lo,hi];
 const num=(v,lo,hi,d)=>(typeof v==='number'&&isFinite(v))?Math.max(lo,Math.min(hi,v)):d;
 for(const k in rng)f.spec[k]=num(o.s&&o.s[k],rng[k][0],rng[k][1],f.spec[k]);
 f.spec.wl=o.s&&o.s.wl?1:0;f.spec.tt=o.s&&o.s.tt?1:0;f.spec.fm=Math.max(0,Math.min(FMN.length-1,(o.s&&o.s.fm)|0));
 f.spec.fc=(o.s&&FCOL.some(q=>q[1]===o.s.fc))?o.s.fc:null;
 const e=o.e||{};f.eng.n=Math.max(1,Math.min(4,e.n|0||f.eng.n));f.eng.kind=e.kind==='prop'?'prop':'fan';f.eng.mount=e.mount==='fuse'?'fuse':'wing';f.eng.sc=num(e.sc,.4,1.5,f.eng.sc);f.eng.tm=num(e.tm,.4,2.2,1);
 f.livery=Math.max(0,o.l|0);f.seats=Math.max(1,Math.min(600,o.t|0||f.seats));f.name=String(o.n||'공유').slice(0,16);return f}
function shareCopy(){const code=shareEnc(ED.cfg);let ok=0;try{navigator.clipboard.writeText(code).then(()=>tst('공유 코드를 복사했어요'),()=>{prompt('공유 코드 (복사하세요)',code)});ok=1}catch(e){}if(!ok)prompt('공유 코드 (복사하세요)',code)}
function shareLoad(){const t=prompt('공유 코드를 붙여넣으세요');if(!t)return;let f;try{f=shareDec(t)}catch(e){return tst('코드를 읽을 수 없어요')}
 ED.cfg=f;fkKey='';fkCheck();build();apply(1);tst('불러왔어요: '+f.name+' (저장하면 슬롯에 담겨요)')}
function endEdit(){ED=null;clearTimeout(tm);clearTimeout(fkT);clearTimeout(wtT);acp.classList.remove('ed');if(window.WT){WT.show(false);if(WT.fuseFk)WT.fuseFk({fn:1,tf:1},()=>{})}C.style.visibility='visible'}
function save(go){const c=ED.cfg;c.name=c.name||'커스텀';if(ED.slot>=0)CUS[ED.slot]=c;else if(CUS.length>=CUSMAX)return tst('저장 슬롯이 가득 찼어요 (최대 '+CUSMAX+'개) — 기존 기체를 삭제하세요');else{CUS.push(c);ED.slot=CUS.length-1}
 cusSave();const idx=nDef()+ED.slot;cusRebuild();endEdit();acHook.fill();acHook.sel(idx*2);acHook.refresh(idx*2);tst('저장했어요: '+c.name);if(go)$('acGo').click()}
function close(sel){endEdit();cusRebuild();acHook.fill();if(sel)acHook.sel(0)}
function open(){const k=acHook.K(),i=k>>1,T=ACT[i];let cfg,slot=-1;
 if(T.cus){slot=i-nDef();cfg=clone(CUS[slot])}else{cfg=fromBase(i);if(CUS.length>=CUSMAX)return tst('저장 슬롯이 가득 찼어요 (최대 '+CUSMAX+'개)')}
 ED={cfg,slot,idx:slot>=0?i:ACT.length};if(slot<0)cfg.name='MY-'+(CUS.length+1);
 fkKey=cfg.spec.fn+'/'+cfg.spec.tf;fkPct=1;fkInfo='';tab='body';Pp.hidden=!popOpen;
 acp.classList.add('ed');build();toolbar();apply(1,1)}
const b=document.createElement('button');b.id='acEd';b.textContent='기체 편집';
b.onclick=open;$('acB').insertBefore(b,$('acBk'));
// 선택이 바뀔 때 버튼 이름: 커스텀이면 '이 기체 편집', 아니면 '복제해서 편집'
const sel0=acHook.sel;acHook.sel=k=>{sel0(k);try{b.textContent=ACT[k>>1].cus?'이 기체 편집':'복제해서 편집'}catch(e){}};
$('acBk').addEventListener('click',()=>{if(ED){endEdit();cusRebuild();acHook.fill()}});
})();

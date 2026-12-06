/* ===== Flight Pad OS: 실제 태블릿 OS 스타일 홈 · 앱 아이콘(자체 SVG 픽토그램) =====
 기능: 마지막 선택 기억(localStorage) · 가까운 공항 버튼 · 예상 비행 시간(기종별 순항 속도) · 탑승 이력 앱(최근 5건)
       · 알림 배지(탑승 대기/도착 임박: 홈 아이콘·상태 표시줄 시계·상단 Flight Pad 버튼) · 설정 앱(밝은 테마·글자 크기)
 기존 tabRender/tabAct/tabSelInit/settle 은 감싸기만 하고 원래 동작은 그대로 호출. */
(function(){'use strict';
if(typeof TAB==='undefined'||typeof tabRender!=='function')return;
const $=id=>document.getElementById(id),LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const J=(k,d)=>{try{return JSON.parse(LS(k))??d}catch(e){return d}};
const f0=n=>Math.round(n).toLocaleString();

/* ---------- 기종별 순항 속도 (m/s) ----------
 코드에 기종별 순항 속도 값은 없고, 오토파일럿 기본 목표 속도 ap.spdT=125 m/s(≈243kt)와
 체크리스트 "순항 속도 220~300kt" 범위만 있음 → 표준형은 AP 기본값, 소형/대형은 그 범위 안에서 정한 값(가상). */
const CRZ=[125,116,136];ACT.forEach((t,i)=>{if(t.crz==null)t.crz=CRZ[i]||125});
const acType=()=>ACT[ACI>>1]||ACT[0];
function flightTime(a,b){const A=RW[a],B=RW[b];if(!A||!B)return null;const d=Math.hypot(A.x-B.x,A.z-B.z),crz=acType().crz,
  air=d*1.15/crz+240; /* 경로 굴곡 15% + 상승·강하·접근 4분 */ return{air,block:air+360,kt:Math.round(crz*1.944),d}}
const mmss=s=>{const m=Math.round(s/60);return m<60?'약 '+m+'분':'약 '+Math.floor(m/60)+'시간 '+(m%60)+'분'};
window.PAD_ETA=flightTime;

/* ---------- 마지막 선택 기억 ---------- */
const sel0=tabSelInit;
window.tabSelInit=tabSelInit=function(){sel0();const s=J('sim_tabsel',null),n=RW.length;
 if(s&&s.dep>=0&&s.dep<n&&s.tg>=0&&s.tg<n&&s.dep!==s.tg)TAB.sel={dep:s.dep|0,dg:s.dg|0,tg:s.tg|0,tgg:s.tgg|0}};
const saveSel=()=>{if(TAB.sel)LS('sim_tabsel',JSON.stringify(TAB.sel))};
const act0=tabAct;window.tabAct=tabAct=function(a){const r=act0(a);saveSel();return r};
// 메인 메뉴 출발/도착 선택도 기억
{const ids=['mDep','mDst','mFree'];const sv=J('sim_menusel',{});ids.forEach(id=>{const e=$(id);if(!e)return;if(sv[id]!=null&&e.options[sv[id]]&&String(sv[id])!==String(e.value)){e.value=sv[id]}
  e.addEventListener('change',()=>{const o=J('sim_menusel',{});ids.forEach(k=>{if($(k))o[k]=$(k).value});LS('sim_menusel',JSON.stringify(o))})});
 if($('mDep')&&$('mDst')&&$('mDep').value===$('mDst').value)$('mDst').value=(+$('mDep').value+1)%RW.length}

/* ---------- 가까운 공항 ---------- */
function nearest(){let b=0,bd=1e18;RW.forEach((r,i)=>{const d=Math.hypot(P.position.x-r.x,P.position.z-r.z);if(d<bd){bd=d;b=i}});return b}
function goNearest(){if(!TAB.sel)tabSelInit();const S=TAB.sel,n=nearest();S.dep=n;S.dg=0;if(S.tg===n)S.tg=(n+1)%RW.length,S.tgg=0;saveSel();toast('가장 가까운 공항: '+RW[n].sn,'g');tabRender()}

/* ---------- 탑승 이력 ---------- */
const HIST=window.PAD_HIST={list:J('sim_hist',[]),add(e){this.list.unshift(e);this.list.length=Math.min(this.list.length,30);LS('sim_hist',JSON.stringify(this.list));this.unseen=1;badge()}};
if(typeof settle==='function'){const s0=settle;window.settle=settle=function(a,b,pax,fare){try{const L=LED||{},net=fare-(L.fuel||0)-(L.fee||0)-(L.gate||0)-(L.svc||0)-(L.ops||0)+(L.bonus||0);
  HIST.add({t:Date.now(),a,b,an:RW[a]&&RW[a].sn,bn:RW[b]&&RW[b].sn,pax,fare,fee:L.fee||0,fuel:L.fuel||0,gate:L.gate||0,svc:L.svc||0,ops:L.ops||0,bonus:L.bonus||0,net,ac:acType().n,no:BK&&BK.no||''})}catch(e){console.warn('[PAD] hist',e)}return s0.apply(this,arguments)}}

/* ---------- 설정 ---------- */
const SET=window.PAD_SET={theme:LS('pad_theme')||'dark',fs:+(LS('pad_fs')||1),
 apply(){const s=$('tabS');if(!s)return;s.classList.toggle('lt',this.theme==='light'||(this.theme==='auto'&&!(typeof SKT!=='undefined'&&(SKT.h<6.5||SKT.h>19))));s.style.setProperty('--fz',this.fs)},
 set(k,v){this[k]=v;LS(k==='theme'?'pad_theme':'pad_fs',v);this.apply();tabRender()}};

/* ---------- 상태 / 배지 ---------- */
function padState(){if(typeof BK==='undefined'||!BK)return null;if(!BK.on)return{k:'board',t:'탑승 대기',d:RW[BK.dep].sn+(BK.gt?' 게이트 '+BK.gt.n:'')+'에서 승객이 기다려요'};
 const o=BK.tgg||RW[BK.tg],d=Math.hypot(P.position.x-o.x,P.position.z-o.z);if(d<7000)return{k:'arr',t:'도착 임박',d:RW[BK.tg].sn+'까지 '+(d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km')};return null}
function badge(){const s=padState(),tb=$('tbt');if(tb){tb.classList.toggle('bdg',!!s||!!HIST.unseen);tb.classList.toggle('arr',!!s&&s.k==='arr')}}
setInterval(badge,1500);

/* ---------- 아이콘 (자체 픽토그램) ---------- */
const SV=(p,sw)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(sw||1.9)+'" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
const IC={
 book:SV('<path d="M2.5 13.5l7.5-2V5a1.5 1.5 0 013 0v6.5l8 3v2l-8-1.6V19l2 1.5V22L12 21l-3 1v-1.5l2-1.5v-4.1l-8.5 1.6z" fill="currentColor" stroke="none"/>'),
 pass:SV('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M15 5v14" stroke-dasharray="2 2"/><path d="M6.5 10h5M6.5 13.5h3.5"/>'),
 gops:SV('<path d="M3 15h11V8h3.5l3 4v3H22"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M3 15V9h7v6"/>'),
 map:SV('<path d="M9 4L3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>'),
 hist:SV('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/><path d="M3.5 12H1.8M3.8 7.5L2.6 6.6"/>'),
 wx:SV('<circle cx="8.5" cy="8.5" r="3"/><path d="M8.5 2.5v1.3M2.5 8.5h1.3M4.3 4.3l.9.9M12.7 4.3l-.9.9"/><path d="M9 19h9a3.5 3.5 0 00.3-7A5 5 0 009 13a3 3 0 000 6z"/>'),
 mcdu:SV('<rect x="4" y="2.5" width="16" height="19" rx="2"/><rect x="7" y="5" width="10" height="6.5" rx=".8"/><path d="M7.5 14.5h.01M10.5 14.5h.01M13.5 14.5h.01M16.5 14.5h.01M7.5 17.5h.01M10.5 17.5h.01M13.5 17.5h.01M16.5 17.5h.01" stroke-width="2.6"/>'),
 set:SV('<circle cx="12" cy="12" r="3"/><path d="M12 2.5l1.6 2.6 3-.6.6 3 2.6 1.6-1.3 2.9 1.3 2.9-2.6 1.6-.6 3-3-.6L12 21.5l-1.6-2.6-3 .6-.6-3-2.6-1.6L5.5 12 4.2 9.1l2.6-1.6.6-3 3 .6z"/>'),
 back:SV('<path d="M15 5l-7 7 7 7"/>',2.4),close:SV('<path d="M6 6l12 12M18 6L6 18"/>',2.2),
 sig:'<svg viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="5" y="5.5" width="3" height="6.5" rx=".8"/><rect x="10" y="3" width="3" height="9" rx=".8"/><rect x="15" y="0" width="3" height="12" rx=".8" opacity=".35"/></svg>',
 wifi:'<svg viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M1.5 4.5a9.5 9.5 0 0113 0M4 7.3a6 6 0 018 0"/><circle cx="8" cy="10" r="1" fill="currentColor" stroke="none"/></svg>',
 bat:'<svg viewBox="0 0 26 12"><rect x=".7" y=".7" width="21.6" height="10.6" rx="3" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width="1.2"/><rect x="2.3" y="2.3" width="15.4" height="7.4" rx="1.6" fill="currentColor"/><path d="M23.8 4v4a2 2 0 000-4z" fill="currentColor" opacity=".5"/></svg>',
 near:SV('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/><path d="M12 1.5V5M12 19v3.5M1.5 12H5M19 12h3.5"/>'),
 plane:SV('<path d="M2.5 13.5l7.5-2V5a1.5 1.5 0 013 0v6.5l8 3v2l-8-1.6V19l2 1.5V22L12 21l-3 1v-1.5l2-1.5v-4.1l-8.5 1.6z" fill="currentColor" stroke="none"/>')};
const APPS=[['book','비행 예약','#0a84ff','#5ac8fa'],['pass','탑승권','#ff9f0a','#ffcc00'],['gops','지상조업','#30d158','#34c759'],['map','공항 지도','#32ade6','#64d2ff'],
 ['hist','탑승 이력','#5e5ce6','#bf5af2'],['wx','날씨','#0a84ff','#7dd3fc'],['mcdu','MCDU','#1c1c1e','#48484a'],['set','설정','#8e8e93','#aeaeb2']];
const DOCK=['book','pass','map','set'];
const appBtn=(k,lbl,dot)=>{const a=APPS.find(x=>x[0]===k);return'<button class="app" '+(k==='mcdu'?'data-q="mcdu"':'data-t="'+k+'"')+' aria-label="'+a[1]+'"><i style="--a:'+a[2]+';--b:'+a[3]+'">'+IC[k]+(dot?'<em>'+(dot===true?'':dot)+'</em>':'')+'</i>'+(lbl?'<span>'+a[1]+'</span>':'')+'</button>'};

/* ---------- 프레임 업그레이드 (상태 표시줄 · 버튼 아이콘) ---------- */
function frame(){const s=$('tabS');if(!s||s._os)return;s._os=1;s.classList.add('os');
 const sb=s.querySelector('.sb');if(sb)sb.innerHTML='<span class="ck"><span id="tabT"></span><i id="tabDot"></i></span><span class="isl"></span><span class="ri">'+IC.sig+IC.wifi+'<b id="tabBat">100</b>'+IC.bat+'</span>';
 const bk=$('tabBk');if(bk)bk.innerHTML=IC.back;const x=s.querySelector('.hd [data-x]');if(x)x.innerHTML=IC.close;SET.apply()}

/* ---------- 내 페이지들 ---------- */
const TITLE={home:'',hist:'탑승 이력',set:'설정',wx:'날씨'};
function status(){const now=new Date(),t=$('tabT');if(t)t.textContent=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
 const s=padState(),d=$('tabDot');if(d){d.className=s?s.k:'';d.title=s?s.t:''}
 const b=$('tabBat');if(b)b.textContent=Math.max(20,100-Math.floor((performance.now()/60000)%80))}
function homeHtml(){const now=new Date(),s=padState(),days='일월화수목금토';
 const date=(now.getMonth()+1)+'월 '+now.getDate()+'일 '+days[now.getDay()]+'요일';
 let w='<div class="wg"><div class="clk"><b>'+String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0')+'</b><small>'+date+'</small></div>';
 if(typeof BK!=='undefined'&&BK){const e=flightTime(BK.dep,BK.tg);w+='<div class="bkw'+(s?' '+s.k:'')+'" data-t="pass"><small>'+(s?s.t:'내 예약')+' · '+BK.no+'</small><div class="rt"><b>'+RW[BK.dep].sn+'</b>'+IC.plane+'<b>'+RW[BK.tg].sn+'</b></div><small>'+(s?s.d:(BK.on?'비행 중':'탑승 전'))+(e?' · 비행 '+mmss(e.air):'')+'</small></div>'}
 else{const h=HIST.list[0];w+='<div class="bkw" data-t="book"><small>예약 없음</small><div class="rt"><b>'+(TAB.sel?RW[TAB.sel.dep].sn:'—')+'</b>'+IC.plane+'<b>'+(TAB.sel?RW[TAB.sel.tg].sn:'—')+'</b></div><small>'+(h?'최근: '+h.an+' → '+h.bn+' · 순이익 '+(h.net<0?'−':'+')+'$'+f0(Math.abs(h.net)):'눌러서 항공편 예약')+'</small></div>'}
 w+='</div>';
 const grid='<div class="grid">'+APPS.filter(a=>!DOCK.includes(a[0])).map(a=>appBtn(a[0],1,a[0]==='hist'&&HIST.unseen?true:0)).join('')+'</div>';
 const dock='<div class="dock">'+DOCK.map(k=>appBtn(k,0,(k==='book'||k==='pass')&&s?(k==='pass'?(s.k==='arr'?'!':'1'):0):0)).join('')+'</div>';
 return'<div class="home">'+w+grid+dock+'</div>'}
function histHtml(){HIST.unseen=0;badge();const L=HIST.list.slice(0,5);if(!L.length)return'<div class="cd">아직 완료한 비행이 없어요.<br><small>승객 수송 임무를 마치고 도착 게이트에서 하차하면 여기에 기록돼요.</small></div>';
 const tot=HIST.list.reduce((a,e)=>a+e.net,0);
 return'<div class="hs"><div class="sum"><div><small>총 비행</small><b>'+HIST.list.length+'회</b></div><div><small>누적 순이익</small><b class="'+(tot<0?'m':'p')+'">'+(tot<0?'−':'+')+'$'+f0(Math.abs(tot))+'</b></div></div>'+
  L.map(e=>{const d=new Date(e.t);return'<div class="it"><div class="r1"><b>'+e.an+'</b>'+IC.plane+'<b>'+e.bn+'</b><span>'+(d.getMonth()+1)+'/'+d.getDate()+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+'</span></div>'+
   '<div class="kv"><div>운임 ('+e.pax+'명)<b class="p">+$'+f0(e.fare)+'</b></div><div>착륙료<b class="m">−$'+f0(e.fee)+'</b></div><div>연료·게이트·서비스·운항<b class="m">−$'+f0(e.fuel+e.gate+e.svc+(e.ops||0))+'</b></div><div>순이익<b class="'+(e.net<0?'m':'p')+'">'+(e.net<0?'−':'+')+'$'+f0(Math.abs(e.net))+'</b></div></div><small>'+(e.no?e.no+' · ':'')+e.ac+'</small></div>'}).join('')+
  '<button class="go cx" data-q="hclr">이력 지우기</button></div>'}
function setHtml(){const seg=(k,v,t,cur)=>'<button class="'+(String(cur)===String(v)?'on':'')+'" data-q="set:'+k+':'+v+'">'+t+'</button>';
 return'<div class="st"><div class="grp"><div class="gl">화면</div><div class="row"><span>테마</span><div class="seg">'+seg('theme','dark','다크',SET.theme)+seg('theme','light','라이트',SET.theme)+seg('theme','auto','자동',SET.theme)+'</div></div>'+
  '<div class="row"><span>글자 크기</span><div class="seg">'+seg('fs',.9,'작게',SET.fs)+seg('fs',1,'보통',SET.fs)+seg('fs',1.15,'크게',SET.fs)+seg('fs',1.3,'아주 크게',SET.fs)+'</div></div></div>'+
  '<div class="grp"><div class="gl">기억된 선택</div><div class="row"><span>예약 화면 출발·도착</span><b>'+(TAB.sel?RW[TAB.sel.dep].sn+' → '+RW[TAB.sel.tg].sn:'—')+'</b></div><div class="row"><span>초기화</span><button class="sm" data-q="selclr">지우기</button></div></div>'+
  '<div class="grp"><div class="gl">정보</div><div class="row"><span>기종</span><b>'+acType().n+'</b></div><div class="row"><span>순항 속도 (예상 시간 계산용)</span><b>'+Math.round(acType().crz*1.944)+' kt</b></div><div class="row"><span>성능: 정적 메시 배칭</span><b>'+(window.PERF_BATCH?(PERF_BATCH.off?'꺼짐':PERF_BATCH.stat.merged+'개 → '+PERF_BATCH.stat.batches+'묶음'):'—')+'</b></div></div></div>'}
function wxHtml(){if(!window.WXP)return'<div class="cd">날씨 모듈 없음</div>';const s=TAB.sel||{dep:nearest(),tg:(nearest()+1)%RW.length},L=[...new Set([nearest(),s.dep,s.tg].concat(typeof BK!=='undefined'&&BK?[BK.dep,BK.tg]:[]))];
 return'<div class="wxl">'+L.map(i=>{const k=WXP.at(i),o=window.WX?WX.obs(i):null,sf=o&&o.s;return'<div class="cd wxc"><div class="wi">'+WXP.icon(k,36)+'</div><div><b>'+RW[i].sn+' · '+WXP.TYPES[k].ko+'</b><small>'+(o?o.tC+'° · 바람 '+String(Math.round(sf.dir)).padStart(3,'0')+'° '+Math.round(sf.kt)+'kt · 시정 '+(o.vis>=10?'10km+':o.vis+'km'):'')+'</small><small class="mt">'+(window.WX?WX.metar(i):'')+'</small></div></div>'}).join('')+
  '<button class="go" data-q="wxp">날씨 설정 열기 (자동/지정 · 와이퍼 · 방빙)</button></div>'}

/* ---------- tabRender 감싸기 ---------- */
const r0=tabRender;
window.tabRender=tabRender=function(){frame();const pg=TAB.pg,B=$('tabB');
 if(pg in TITLE){if(!TAB.sel)tabSelInit();$('tabBk').style.visibility=pg==='home'?'hidden':'visible';$('tabH').textContent=TITLE[pg];
  const h=pg==='home'?homeHtml():pg==='hist'?histHtml():pg==='set'?setHtml():wxHtml();
  if(B._h!==h){const y=B.scrollTop,same=B._p===pg;B._h=h;B._p=pg;B.innerHTML=h;if(same){B.scrollTop=y;B.style.animation='none'}else{B.style.animation='';B.scrollTop=0}}}
 else{r0();inject(pg,B)}
 $('tabS').classList.toggle('hm0',pg==='home');status()};
function inject(pg,B){if(pg!=='book'||B.querySelector('[data-x6]'))return;
 const S=TAB.sel,booked=typeof BK!=='undefined'&&BK,a=booked?BK.dep:S&&S.dep,b=booked?BK.tg:S&&S.tg,e=a!=null?flightTime(a,b):null,kv=B.querySelector('.kv');
 if(kv&&e){const d=document.createElement('div');d.dataset.x6=1;d.innerHTML='예상 비행 시간<b>'+mmss(e.air)+'</b><small class="eta">블록 '+mmss(e.block)+' · '+acType().n.split(' ')[0]+' 순항 '+e.kt+'kt 기준</small>';kv.appendChild(d)}
 if(!booked){const row=B.querySelector('[data-b="dep-"]');if(row){const n=document.createElement('button');n.className='nr';n.dataset.q='near';n.dataset.x6=1;n.innerHTML=IC.near+'<span>가까운 공항</span>';row.parentNode.after(n)}}}

/* ---------- 클릭 처리 (내 액션: data-q) ---------- */
$('tab').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const q=b.dataset.q;
 if(q==='near')goNearest();else if(q==='mcdu'){tabToggle(0);window.MCDUX&&MCDUX.open()}else if(q==='wxp'){tabToggle(0);window.WXP&&WXP.panel(true)}
 else if(q==='hclr'){if(confirm('탑승 이력을 모두 지울까요? 되돌릴 수 없어요.')){HIST.list=[];LS('sim_hist','[]');tabRender()}}
 else if(q==='selclr'){LS('sim_tabsel','');TAB.sel=null;tabSelInit();tabRender()}
 else if(q.startsWith('set:')){const[,k,v]=q.split(':');SET.set(k,k==='fs'?+v:v)}});

/* 열 때 OS 프레임 적용 */
const tg0=tabToggle;window.tabToggle=tabToggle=function(on){frame();const r=tg0(on);badge();return r};
frame();badge();
console.info('[PAD] OS ready');
})();

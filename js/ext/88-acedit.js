/* 기체 편집기: 기체 선택 화면(#acp)에 '기체 편집' 패널을 붙인다.
   - 기본 기종을 골라 엔진(1~4발, 터보팬/터보프롭), 날개, 윙렛, 꼬리, 동체(지름·길이·재질·색)를 고치고
     3D 미리보기로 바로 확인, 슬롯(최대 CUSMAX개)에 저장한다. 저장분은 기체 목록에 기종으로 들어간다.
   - 데이터/형상은 js/core/05-aircraft.js (SPD, makeEng, customType, aeroOf), 미리보기는 09 의 acHook. */
(function(){'use strict';
if(typeof ACT==='undefined'||typeof customType!=='function'||!window.acHook||!document.getElementById('acp'))return;
const $=id=>document.getElementById(id),acp=$('acp'),tst=m=>{try{toast(m)}catch(e){}};
const nDef=()=>{const i=ACT.findIndex(t=>t.cus);return i<0?ACT.length:i};
const FMN=['도장 (기본)','복합재 (무광)','연마 알루미늄','광택 도장','티타늄'];
const FCOL=[['기본(흰색)',null],['아이보리',0xf1ead6],['은색',0xcfd5db],['연청색',0xc9dcee],['연회색',0xb8bec4],['진회색',0x6b737b],['빨강',0xc0392b],['파랑',0x1f5fa8],['초록',0x2e8b57],['노랑',0xe8b923]];
const style=document.createElement('style');style.textContent=`#aed{flex:0 0 330px;display:none;flex-direction:column;gap:6px;overflow:auto;font-size:12px;padding-right:4px}
#acp.ed #aed{display:flex}#aed{flex-basis:360px}#acp.ed #acL{display:none}#acp.ed #acI,#acp.ed #acB{display:none}#acp.ed #acR{flex:1;min-width:0;overflow:hidden}#acp.ed #acV{flex:1;min-height:0;display:flex;flex-direction:column}#acp.ed #acC{flex:1;height:auto;min-height:220px}
#aed h4{margin:8px 0 2px;font-size:13px;color:#8fd3ff;border-bottom:1px solid #ffffff22;padding-bottom:2px}
#aed label{display:flex;flex-direction:row;align-items:center;gap:8px;justify-content:space-between;text-align:left;margin:0}#aed input[type=checkbox]{width:20px;height:20px;margin:0}#menu #aed select,#aed select{font-size:13px;padding:5px 6px;border-radius:6px}#acp.ed{background:#050c16}
#aed label span{flex:0 0 104px;color:#cfe6f5;font-size:12px}
#aed input[type=range]{flex:1;min-width:0}#aed output{flex:0 0 44px;text-align:right;color:#8fd3ff}
#aed select,#aed input[type=text]{flex:1;min-width:0;background:#0b1a2a;color:#fff;border:1px solid var(--ln);border-radius:6px;padding:4px}
#aed .st{display:grid;grid-template-columns:1fr 1fr;gap:4px}#aed .st div{background:#0b1a2a;border:1px solid var(--ln);border-radius:6px;padding:4px 7px}
#aed .st b{display:block;color:#8fd3ff;font-size:13px}
#aed .bt{display:flex;gap:6px;flex-wrap:wrap;position:sticky;bottom:0;background:rgba(5,12,22,.96);padding:6px 0}#aed .bt button{flex:1;font-size:13px!important;padding:8px 6px}
@media(max-width:640px){#aed{flex:none;max-height:46vh}}`;
document.head.appendChild(style);
const P=document.createElement('div');P.id='aed';acp.insertBefore(P,$('acR'));
let ED=null,tm=0;
const clone=o=>JSON.parse(JSON.stringify(o));
const fromBase=b=>{const B=ACT[b],SP=specOf(B),e=B.eng||engLayout(B);
 return{name:'MY-'+(CUS.length+1),base:b,livery:0,spec:clone(SP),eng:{n:e.length,kind:e.some(x=>x.kind==='prop')?'prop':'fan',mount:e.every(x=>x.mount==='fuse')?'fuse':'wing',sc:B.e,tm:1},seats:B.px[1]}};
const idxOf=()=>ED.idx;
const apply=now=>{clearTimeout(tm);const go=()=>{if(!ED)return;const c=ED.cfg;c.eng.n=Math.max(1,Math.min(4,c.eng.n));
  if(c.eng.mount==='fuse'&&!(c.eng.n===2&&c.eng.kind==='fan'))c.eng.mount='wing';
  {const cap=seatCap(c);if(c.seats>cap){c.seats=cap;const e=$('aeSt');if(e){e.value=cap;e.nextSibling.textContent=cap}const m=$('aeSt');if(m)m.max=cap}}
  const t=customType(c);t.al=[c.livery%ACL.length,(c.livery+1)%ACL.length];ACT[ED.idx]=t;
  const k=ED.idx*2;acHook.refresh(k);if(acHook.K()!==k)acHook.sel(k);stats()};
 if(now)go();else tm=setTimeout(go,220)};
const SL=[['wing','날개',[['ws','길이',.6,1.5,.01],['wc','코드(폭)',.5,1.5,.01],['wtp','날개끝 폭 비',.3,1.3,.01],['wth','두께',.6,1.6,.01],['wsw','후퇴각',-.1,.6,.01],['wd','상반각',-.1,.15,.005],['wy','날개 높이',-.15,1.5,.01],['wz','앞뒤 위치',-1,1,.02]]],
 ['wl','윙렛',[['wlh','높이',.4,1.8,.02]]],
 ['tail','꼬리',[['hs','수평꼬리 길이',.5,1.6,.01],['hc','수평꼬리 폭',.5,1.5,.01],['hd','수평꼬리 상반각',-.1,.3,.01],['vs','수직꼬리 높이',.6,1.6,.01],['vc','수직꼬리 폭',.6,1.5,.01]]],
 ['fus','동체',[['fd','지름',.7,1.4,.01],['fl','길이',.7,1.4,.01],['gx','주기어 간격',1,3,.05]]]];
const build=()=>{const c=ED.cfg,s=c.spec,e=c.eng;let h='<h4>기본</h4>';
 h+='<label><span>이름</span><input type="text" id="aeN" maxlength="16" value="'+c.name.replace(/"/g,'')+'"></label>';
 h+='<label><span>기본 기체</span><select id="aeB">'+ACT.slice(0,nDef()).map((t,i)=>'<option value="'+i+'"'+(i===c.base?' selected':'')+'>'+t.n+'</option>').join('')+'</select></label>';
 h+='<label><span>항공사 도장</span><select id="aeL">'+ACL.map((l,i)=>'<option value="'+i+'"'+(i===c.livery?' selected':'')+'>'+l.n+'</option>').join('')+'</select></label>';
 {const cap=seatCap(c);c.seats=Math.min(c.seats||cap,cap);h+='<label><span>좌석 수</span><input type="range" id="aeSt" min="2" max="'+cap+'" step="1" value="'+c.seats+'"><output>'+c.seats+'</output></label>'}
 h+='<h4>엔진</h4>';
 h+='<label><span>개수</span><select id="aeEn">'+[1,2,3,4].map(n=>'<option'+(n===e.n?' selected':'')+'>'+n+'</option>').join('')+'</select></label>';
 h+='<label><span>종류</span><select id="aeEk"><option value="fan"'+(e.kind==='fan'?' selected':'')+'>터보팬</option><option value="prop"'+(e.kind==='prop'?' selected':'')+'>터보프롭</option></select></label>';
 h+='<label><span>장착</span><select id="aeEm"><option value="wing"'+(e.mount==='wing'?' selected':'')+'>날개 아래/위</option><option value="fuse"'+(e.mount==='fuse'?' selected':'')+'>동체 후방 (2발 터보팬)</option></select></label>';
 const rg=(id,l,v,a,b,st)=>'<label><span>'+l+'</span><input type="range" id="'+id+'" min="'+a+'" max="'+b+'" step="'+st+'" value="'+v+'"><output>'+(+v).toFixed(2)+'</output></label>';
 h+=rg('aeEs','엔진 크기',e.sc,.4,1.5,.01)+rg('aeEt','출력 배율',e.tm,.4,2.2,.01);
 for(const[k,n,L]of SL){h+='<h4>'+n+'</h4>';if(k==='wl')h+='<label><span>윙렛 사용</span><input type="checkbox" id="aeWl"'+(s.wl?' checked':'')+'></label>';
  if(k==='tail')h+='<label><span>T형 꼬리</span><input type="checkbox" id="aeTt"'+(s.tt?' checked':'')+'></label>';
  for(const[key,l,a,b,st]of L)h+=rg('ae_'+key,l,s[key],a,b,st)}
 h+='<label><span>동체 재질</span><select id="aeFm">'+FMN.map((n,i)=>'<option value="'+i+'"'+(i===s.fm?' selected':'')+'>'+n+'</option>').join('')+'</select></label>';
 h+='<label><span>동체 색</span><select id="aeFc">'+FCOL.map((q,i)=>'<option value="'+i+'"'+(q[1]===s.fc?' selected':'')+'>'+q[0]+'</option>').join('')+'</select></label>';
 h+='<h4>성능 (형상에서 계산)</h4><div class="st" id="aeS"></div>';
 h+='<div class="bt"><button id="aeSv">저장</button><button id="aeGo">저장하고 출발</button><button id="aeDl">삭제</button><button id="aeCn">닫기</button></div>';
 P.innerHTML=h;wire()};
const stats=()=>{const t=ED&&ACT[ED.idx];if(!t)return;const a=acStats(t),f=(v,d)=>v.toFixed(d),S=$('aeS');if(!S)return;
 const r=(k,v)=>'<div>'+k+'<b>'+v+'</b></div>';
 S.innerHTML=r('날개 면적',f(a.WA,0)+' m²')+r('날개폭',f(a.span,1)+' m')+r('종횡비',f(a.AR,1))+r('추정 양항비',f(a.LD,1))+r('총 추력',f(a.thrust/1000,0)+' kN')+r('운항 중량',f(a.mtow/1000,0)+' t')+r('추력/중량',f(a.thrust/(a.mtow*9.81),2))+r('엔진',a.n+'발')+r('좌석',t.px[1]+'석')};
function wire(){const c=ED.cfg,s=c.spec,e=c.eng,q=id=>$(id);
 q('aeN').oninput=ev=>{c.name=ev.target.value.trim()||'커스텀'};
 q('aeB').onchange=ev=>{const n=c.name,l=c.livery,f=fromBase(+ev.target.value);f.name=n;f.livery=l;ED.cfg=f;build();apply(1)};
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
 q('aeDl').style.display=ED.slot>=0?'':'none';stats()}
function save(go){const c=ED.cfg;c.name=c.name||'커스텀';if(ED.slot>=0)CUS[ED.slot]=c;else if(CUS.length>=CUSMAX)return tst('저장 슬롯이 가득 찼어요 (최대 '+CUSMAX+'개) — 기존 기체를 삭제하세요');else{CUS.push(c);ED.slot=CUS.length-1}
 cusSave();const idx=nDef()+ED.slot;cusRebuild();ED=null;acp.classList.remove('ed');acHook.fill();acHook.sel(idx*2);acHook.refresh(idx*2);tst('저장했어요: '+c.name);if(go)$('acGo').click()}
function close(sel){ED=null;acp.classList.remove('ed');cusRebuild();acHook.fill();if(sel)acHook.sel(0)}
function open(){const k=acHook.K(),i=k>>1,T=ACT[i];let cfg,slot=-1;
 if(T.cus){slot=i-nDef();cfg=clone(CUS[slot]);}else{cfg=fromBase(i);if(CUS.length>=CUSMAX)return tst('저장 슬롯이 가득 찼어요 (최대 '+CUSMAX+'개)')}
 ED={cfg,slot,idx:slot>=0?i:ACT.length};if(slot<0)cfg.name='MY-'+(CUS.length+1);
 acp.classList.add('ed');build();apply(1)}
const b=document.createElement('button');b.id='acEd';b.textContent='기체 편집';
b.onclick=open;$('acB').insertBefore(b,$('acBk'));
// 선택이 바뀔 때 버튼 이름: 커스텀이면 '이 기체 편집', 아니면 '복제해서 편집'
const sel0=acHook.sel;acHook.sel=k=>{sel0(k);try{b.textContent=ACT[k>>1].cus?'이 기체 편집':'복제해서 편집'}catch(e){}};
$('acBk').addEventListener('click',()=>{if(ED){ED=null;acp.classList.remove('ed');cusRebuild();acHook.fill()}});
})();

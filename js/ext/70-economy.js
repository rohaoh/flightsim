/* ===== 경제 모델 개선 =====
 기존: 승객 수 = 기종 범위 안 무작위, 운임 = 승객 × (40 + km×6) × 공항 계수, 착륙료 = 공항 고정, 운항 원가 없음.
 개선 (모두 시뮬레이터용 가상 수치):
  · 수요 기반 탑승률: 공항 규모 · 거리 · 시간대(출퇴근 피크/심야) · 평판 · 운임 등급 · ±8% 변동
  · 운임 등급(할인/일반/프리미엄): 운임과 탑승률이 반대로 움직임, 만석 근처면 수요 프리미엄 +8%
  · 거리 체감 운임: 15km 이후 km당 단가 감소
  · 운항 원가: 승무원 인건비(블록 분당) · 정비 적립(비행 분당 + 사이클당) · 항로 관제료(km × 중량) · 기종별 착륙료 보정(MTOW)
  · 서비스 품질: 정시 도착 보너스 / 지연 보상, 착륙 품질(완벽 +, 거친 착륙 승객 보상)
  · 평판(0~100%): 위 결과로 오르내리고 다음 비행 탑승률에 반영
 기존 코드의 운임 지급·비용 차감은 그대로 두고, 정산(settle) 시점에 차액만 더하거나 뺌. 자유 비행은 영향 없음. */
(function(){'use strict';
if(typeof settle!=='function'||typeof RW==='undefined')return;
const $=id=>document.getElementById(id),LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const f0=n=>Math.round(n).toLocaleString(),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const TYPE=[ /* 기종 인덱스 순: SK-200, RJ-100, SK-300 */
 {crew:26,mtm:14,cyc:180,land:1.0,mtow:78},{crew:18,mtm:10,cyc:120,land:.7,mtow:45},{crew:38,mtm:22,cyc:280,land:1.5,mtow:150},
 {crew:14,mtm:8,cyc:90,land:.6,mtow:23},{crew:60,mtm:38,cyc:420,land:2.4,mtow:370},{crew:6,mtm:5,cyc:60,land:.4,mtow:18},{crew:42,mtm:26,cyc:320,land:1.7,mtow:190}];
const CLASS={econ:{n:'할인',fare:.85,lf:1.15},std:{n:'일반',fare:1,lf:1},prem:{n:'프리미엄',fare:1.3,lf:.8}};
const ECO=window.ECO={fc:CLASS[LS('eco_fc')]?LS('eco_fc'):'std',rep:+(LS('eco_rep')??.5),cur:null,air:0,CLASS,
 tIdx(){return typeof ACI!=='undefined'?(ACI>>1):0},type(){const i=this.tIdx(),t=typeof ACT!=='undefined'?ACT[i]:null;return TYPE[i]||(t&&TYPE[t.base])||TYPE[0]},
 setFc(k){if(!CLASS[k])return;this.fc=k;LS('eco_fc',k)},
 setRep(v){this.rep=cl(v,0,1);LS('eco_rep',this.rep.toFixed(3))},
 km(a,b){return Math.hypot(RW[a].x-RW[b].x,RW[a].z-RW[b].z)/1000},
 /* 수요 → 예상 탑승률 */
 demand(a,b,fc,h){const big=i=>apD(i).big,sz=big(a)&&big(b)?.9:(big(a)||big(b))?.8:.68,km=this.km(a,b),dist=km<8?.85:km<=25?1:.95;
  h=h==null?(typeof SKT!=='undefined'&&SKT.h!=null?SKT.h:12):h;const tod=(h>=7&&h<9.5)||(h>=17&&h<20.5)?1.12:(h>=22||h<5.5)?.7:1;
  const rep=.85+.3*this.rep,c=CLASS[fc||this.fc].lf;return{lf:cl(sz*dist*tod*rep*c,.3,1),sz,dist,tod,rep,c}},
 paxFor(a,b,fc){const d=this.demand(a,b,fc),hi=typeof PXH!=='undefined'?PXH:176,lo=typeof PXL!=='undefined'?PXL:110;return cl(Math.round(hi*d.lf*(.92+Math.random()*.16)),Math.round(lo*.4),hi)},
 /* 1인 운임 (거리 체감) */
 fareFor(a,b,pax,fc){const km=this.km(a,b),base=45+Math.min(km,15)*6+Math.max(0,km-15)*4,fm=(apD(a).fm+apD(b).fm)/2,hi=typeof PXH!=='undefined'?PXH:176;
  return Math.round(pax*base*fm*CLASS[fc||this.fc].fare*(pax/hi>.95?1.08:1))},
 /* 운항 원가 */
 ops(a,b,blockS,airS,pax){const T=this.type(),km=this.km(a,b),w=(typeof EM!=='undefined'?EM:48000)/1000+pax*.095+T.mtow*.25;
  const crew=Math.round(T.crew*blockS/60),mnt=Math.round(T.mtm*airS/60+T.cyc),nav=Math.round(km*9*Math.sqrt(w/50)),land=Math.round(apD(b).fee*(T.land-1));
  return{crew,mnt,nav,land,sum:crew+mnt+nav+land}},
 /* 예약 화면용 추정 */
 estimate(a,b,fc){const d=this.demand(a,b,fc),hi=typeof PXH!=='undefined'?PXH:176,pax=Math.round(hi*d.lf),e=window.PAD_ETA?PAD_ETA(a,b):{air:600,block:960},
  fare=this.fareFor(a,b,pax,fc),o=this.ops(a,b,e.block,e.air,pax),fuelKg=(window.FMS?FMS.ffr:6)*e.air,fuel=Math.round(fuelKg*fuelP(b)),
  fees=apD(b).fee+Math.round(apD(b).fee*.45)+Math.round(pax*7+(apD(b).big?450:180));return{d,pax,fare,o,fuel,fees,profit:fare-o.sum-fuel-fees}}};

/* ---- 예약 시 운임 등급 저장 ---- */
if(typeof bkMake==='function'){const m0=bkMake;window.bkMake=bkMake=function(){const r=m0.apply(this,arguments);if(BK)BK.fc=ECO.fc;return r}}

/* ---- 탑승 시 수요 기반 승객 수 · 블록/비행 시간 측정 ---- */
let lock=null;
setInterval(()=>{if(typeof st==='undefined'||!st||typeof CFG==='undefined'||CFG.free)return;
 if(BK&&!BK.on&&st.bd>0&&lock!==BK.no+':'+BK.dep){lock=BK.no+':'+BK.dep;st.bn=ECO.paxFor(BK.dep,BK.tg,BK.fc);ECO.cur={no:BK.no,fc:BK.fc||'std',t0:performance.now(),air:0,lf:st.bn/(typeof PXH!=='undefined'?PXH:176)}}
 if(!BK)lock=null;
 if(ECO.cur&&st.pax&&st.air)ECO.cur.air+=.25},250);

/* ---- 정산: 차액 반영 ---- */
const s0=settle;
window.settle=settle=function(a,b,pax,fare){if(typeof CFG!=='undefined'&&CFG.free)return s0.apply(this,arguments);
 const c=ECO.cur||{fc:'std',t0:performance.now()-((window.PAD_ETA&&PAD_ETA(a,b).block)||900)*1000,air:(window.PAD_ETA&&PAD_ETA(a,b).air)||600};
 const blockS=(performance.now()-c.t0)/1000,airS=c.air,myFare=ECO.fareFor(a,b,pax,c.fc),o=ECO.ops(a,b,blockS,airS,pax);
 const plan=window.PAD_ETA?PAD_ETA(a,b).block:blockS,late=blockS-(plan*1.5+120),items=[];
 let bonus=0,dRep=0;
 if(late<=0){const v=Math.round(myFare*.05);bonus+=v;items.push(['정시 도착 보너스',v]);dRep+=.03}
 else{const v=-Math.min(Math.round(myFare*.3),Math.round(pax*15*Math.ceil(late/300)));bonus+=v;items.push(['지연 보상 ('+Math.round(late/60)+'분 초과)',v]);dRep-=.06}
 const ld=st.landed&&st.landed.t||'';
 if(/완벽/.test(ld)){const v=Math.round(myFare*.03);bonus+=v;items.push(['부드러운 착륙 보너스',v]);dRep+=.05}
 else if(/거친|불시착/.test(ld)){const v=-Math.round(pax*25);bonus+=v;items.push(['거친 착륙 승객 보상',v]);dRep-=.08}
 const delta=(myFare-fare)+bonus-o.sum;MONEY+=delta;
 LED.ops=o.sum;LED.bonus=bonus;
 const rep0=ECO.rep;ECO.setRep(ECO.rep+dRep);
 const r=s0.call(this,a,b,pax,myFare);
 /* 영수증에 행 추가 + 순이익 갱신 */
 try{const box=$('stb'),tRow=box.querySelector('.r.t'),F=v=>'$'+f0(Math.abs(v)),row=(t,v)=>'<div class="r"><span>'+t+'</span><b class="'+(v<0?'m':'p')+'">'+(v<0?'−':'+')+F(v)+'</b></div>';
  if(tRow){const html='<div class="r eco"><span><small>운임 등급 '+CLASS[c.fc].n+' · 탑승률 '+Math.round(pax/(typeof PXH!=='undefined'?PXH:176)*100)+'% · 블록 '+Math.round(blockS/60)+'분 / 비행 '+Math.round(airS/60)+'분</small></span></div>'+
   items.map(i=>row(i[0],i[1])).join('')+row('승무원 인건비',-o.crew)+row('정비 적립 (비행시간·사이클)',-o.mnt)+row('항로 관제료',-o.nav)+(o.land?row('기종별 착륙료 보정 ('+(ECO.type().land*100)+'%)',-o.land):'');
   tRow.insertAdjacentHTML('beforebegin',html);const b2=tRow.querySelector('b'),n=Number((b2.textContent||'').replace(/[^0-9]/g,''))*(/−/.test(b2.textContent)?-1:1)+bonus-o.sum;
   b2.className=n<0?'m':'p';b2.textContent=(n<0?'−':'+')+F(n);
   tRow.insertAdjacentHTML('afterend','<div class="r"><span>평판</span><b>'+Math.round(rep0*100)+'% → '+Math.round(ECO.rep*100)+'%</b></div>')}}catch(e){console.warn('[ECO] receipt',e)}
 LED.ops=0;LED.bonus=0;ECO.cur=null;try{sv()}catch(e){}return r};

/* ---- 예약 화면: 운임 등급 선택 + 수익 추정 ---- */
if(typeof tabRender==='function'){const r0=tabRender;window.tabRender=tabRender=function(){const r=r0.apply(this,arguments);try{inject()}catch(e){console.warn('[ECO] ui',e)}return r}}
function inject(){if(TAB.pg!=='book')return;const B=$('tabB');if(!B||B.querySelector('[data-eco6]'))return;
 const booked=typeof BK!=='undefined'&&BK,S=TAB.sel;if(!booked&&!S)return;const a=booked?BK.dep:S.dep,b=booked?BK.tg:S.tg,fc=booked?(BK.fc||'std'):ECO.fc,e=ECO.estimate(a,b,fc);
 const d=document.createElement('div');d.className='cd eco6';d.dataset.eco6=1;
 d.innerHTML=(booked?'':'<div class="row6"><span>운임 등급</span><div class="seg">'+Object.keys(CLASS).map(k=>'<button class="'+(k===fc?'on':'')+'" data-eco="'+k+'">'+CLASS[k].n+'</button>').join('')+'</div></div>')+
  '<div class="kv"><div>예상 탑승률<b>'+Math.round(e.d.lf*100)+'% (약 '+e.pax+'명)</b></div><div>예상 운임 수입<b class="p">+$'+f0(e.fare)+'</b></div>'+
  '<div>운항 원가<b class="m">−$'+f0(e.o.sum)+'</b><small>승무원 $'+f0(e.o.crew)+' · 정비 $'+f0(e.o.mnt)+' · 관제 $'+f0(e.o.nav)+(e.o.land?' · 착륙료 보정 $'+f0(e.o.land):'')+'</small></div>'+
  '<div>연료·공항 비용<b class="m">−$'+f0(e.fuel+e.fees)+'</b></div><div>예상 순이익<b class="'+(e.profit<0?'m':'p')+'">'+(e.profit<0?'−':'+')+'$'+f0(Math.abs(e.profit))+'</b></div>'+
  '<div>평판<b>'+Math.round(ECO.rep*100)+'%</b><small>정시·부드러운 착륙 ↑ / 지연·거친 착륙 ↓</small></div></div>'+
  '<div class="nt">수요 요인: 공항 규모 ×'+e.d.sz.toFixed(2)+' · 거리 ×'+e.d.dist.toFixed(2)+' · 시간대 ×'+e.d.tod.toFixed(2)+' · 평판 ×'+e.d.rep.toFixed(2)+' · 등급 ×'+e.d.c.toFixed(2)+' (가상 수치)</div>';
 const go=B.querySelector('.go');(go&&!booked?go:null)?go.before(d):B.appendChild(d)}
document.getElementById('tab')&&$('tab').addEventListener('click',e=>{const b=e.target.closest('[data-eco]');if(!b)return;ECO.setFc(b.dataset.eco);const B=$('tabB');B._h=null;tabRender()});
console.info('[ECO] economy model ready · rep',Math.round(ECO.rep*100)+'%');
})();

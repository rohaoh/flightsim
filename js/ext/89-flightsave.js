/* ===== 비행 이어하기 =====
 비행 중 5초마다(그리고 탭을 닫거나 숨길 때) 지금 비행(맵 시드·크기·기종·출발 설정·기체 상태·위치·돈)을 저장해 두고,
 시작 화면에 '저장한 비행 이어하기'를 보여 준다. 누르면 같은 시드로 다시 열어 같은 설정으로 시작한 뒤 저장한 위치·상태를 되돌린다.
 사고(기체 파손)나 멀티 참가자 상태에서는 저장하지 않고, 파손되면 저장을 지운다. 기록(돈 등)은 기존 저장을 그대로 쓴다. `?nosave` 로 끈다. */
(function(){'use strict';
if(/[?&]nosave/.test(location.search)||typeof st==='undefined'||typeof P==='undefined')return;
const KEY='fs_flight',isV=v=>v&&typeof v==='object'&&typeof v.x==='number'&&typeof v.y==='number'&&typeof v.z==='number'&&typeof v.set==='function';
function dump(o){const r={};if(!o)return r;for(const k of Object.keys(o)){const v=o[k],t=typeof v;
 if(t==='number'){if(isFinite(v))r[k]=v}else if(t==='boolean')r[k]=v;else if(t==='string'){if(v.length<80)r[k]=v}
 else if(Array.isArray(v)){if(v.length<80&&v.every(x=>typeof x==='number'&&isFinite(x)))r[k]=v}
 else if(isV(v)&&[v.x,v.y,v.z].every(isFinite))r[k]={_v:1,x:v.x,y:v.y,z:v.z}}return r}
function put(o,d){if(!o||!d)return;for(const k in d){const v=d[k],c=o[k];
 if(v&&v._v){if(isV(c))c.set(v.x,v.y,v.z)}else if(Array.isArray(v)){if(Array.isArray(c))for(let i=0;i<c.length&&i<v.length;i++)if(typeof c[i]==='number')c[i]=v[i]}
 else if(typeof v===typeof c)o[k]=v}}
const flying=()=>typeof inMenu!=='undefined'&&!inMenu&&st&&P&&!(window.NET&&NET.mode==='guest')&&typeof loading!=='undefined'&&!loading;
function save(){if(!flying())return;try{if(st.dead){localStorage.removeItem(KEY);return}
 const c=CFG;localStorage.setItem(KEY,JSON.stringify({v:1,t:Date.now(),seed:SEED,map:MAPKEY,aci:ACI,cfg:{dep:c.dep,dst:c.dst,free:c.free||c.fb?1:0,ring:c.ring,st:c.st,gate:c.gate,dgate:c.dgate},
  s:dump(st),a:dump(ap),p:[P.position.x,P.position.y,P.position.z],q:[P.quaternion.x,P.quaternion.y,P.quaternion.z,P.quaternion.w],m:typeof MONEY==='number'?MONEY:null}))}catch(e){}}
setInterval(save,5000);addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
const load=()=>{try{const d=JSON.parse(localStorage.getItem(KEY)||'null');return d&&d.v===1&&Date.now()-d.t<14*864e5&&Array.isArray(d.p)&&d.p.every(isFinite)?d:null}catch(e){return null}};
/* ---------- 시작 화면 버튼 ---------- */
function ago(t){const m=Math.max(1,Math.round((Date.now()-t)/6e4));return m<60?m+'분 전':m<1440?Math.round(m/60)+'시간 전':Math.round(m/1440)+'일 전'}
function btn(){const home=document.querySelector('#menu [data-pg="home"]');if(!home||document.getElementById('mResume'))return;const d=load();if(!d)return;
 const b=document.createElement('button');b.id='mResume';b.textContent='저장한 비행 이어하기 · '+ago(d.t)+(d.s&&typeof d.s.fuel==='number'?'':'');
 b.onclick=()=>{try{localStorage.setItem('sim_ac',d.aci);localStorage.setItem('sim_map',d.map);sessionStorage.setItem('sim_resume','1');sessionStorage.setItem('sim_nav','?seed='+d.seed+'&size='+d.map);history.replaceState(null,'',location.pathname+location.hash)}catch(e){return}location.reload()};
 home.insertBefore(b,home.querySelector('[data-go]'))}
btn();setInterval(btn,1500);
/* ---------- 다시 열린 뒤 자동 시작 + 상태 복원 ---------- */
let want=false;try{want=sessionStorage.getItem('sim_resume')==='1';sessionStorage.removeItem('sim_resume')}catch(e){}
if(want){const d=load();if(d){const $=id=>document.getElementById(id),c=d.cfg||{},set=(id,v)=>{const e=$(id);if(e&&v!=null)e.value=v};
 const go=()=>{try{const free=!!c.free;set('mFree',c.dep);set('mDep',c.dep);set('mSt',c.st);set('pSt',c.st);set('mG',c.gate);set('pG',c.gate);set('pG2',c.dgate);set('mDst',c.dst);set('mRing',c.ring);
  if(typeof loadStart==='function')loadStart(free)}catch(e){console.warn('[save] 시작 실패',e);return}
  let n=0;const t=setInterval(()=>{if(++n>4000){clearInterval(t);return}if(!flying())return;clearInterval(t);console.info('[save] 시작 감지, 복원 대기');setTimeout(()=>{try{put(st,d.s);put(ap,d.a);P.position.set(d.p[0],d.p[1],d.p[2]);if(Array.isArray(d.q)&&d.q.every(isFinite))P.quaternion.set(d.q[0],d.q[1],d.q[2],d.q[3]);if(typeof MONEY==='number'&&typeof d.m==='number')MONEY=d.m;
    console.info('[save] 복원 적용 fuel='+st.fuel+' x='+P.position.x);try{toast('저장한 비행을 이어서 시작했어요','')}catch(e){}}catch(e){console.warn('[save] 복원 실패',e)}},1500)},300)};
 addEventListener('sim-ready',()=>setTimeout(go,800))}}
console.info('[save] 비행 이어하기');
})();

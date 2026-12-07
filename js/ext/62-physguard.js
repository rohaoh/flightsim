/* ===== 물리 안전장치 =====
 - 한 번이라도 NaN/Infinity 가 위치·속도·자세에 들어가면 이후 모든 계산이 NaN 이 되어 화면이 사라지고 복구가 안 된다.
 - step() 를 감싸 직전 정상 상태를 보관(숫자 9개 복사, 120Hz 에서도 거의 공짜)하고, 비정상 값이 나오면 그 상태로 되돌린 뒤
   st 안의 비정상 숫자 필드는 0 으로 바꾼다. 짧은 시간에 반복되면 '비행 모델 오류'로 처리해 멈춘 화면 대신 추락 화면을 보여 준다.
 - 정상일 때는 동작이 달라지지 않는다. `?nophysguard` 로 끈다. */
(function(){'use strict';
if(/[?&]nophysguard/.test(location.search)||typeof step!=='function'||typeof P==='undefined')return;
const s0=step,pp=new Float64Array(3),pv=new Float64Array(3),pq=new Float64Array(4);let hits=0,t0=0,have=false,pst=null;
const ok=n=>n===n&&n-n===0;
window.step=step=function(dt){
 if(!st||!P||st.dead||!st.v)return s0(dt);
 const p=P.position,v=st.v,q=P.quaternion;
 if(pst!==st){pst=st;have=false}
 s0(dt);
 if(ok(p.x+p.y+p.z+v.x+v.y+v.z+q.x+q.y+q.z+q.w)){pp[0]=p.x;pp[1]=p.y;pp[2]=p.z;pv[0]=v.x;pv[1]=v.y;pv[2]=v.z;pq[0]=q.x;pq[1]=q.y;pq[2]=q.z;pq[3]=q.w;have=true;return}
 const now=performance.now();if(now-t0>2000)hits=0;t0=now;hits++;
 console.error('[physguard] 비정상 값 감지 → 직전 상태로 복구 ('+hits+')');
 if(have){p.set(pp[0],pp[1],pp[2]);v.set(pv[0],pv[1],pv[2]);q.set(pq[0],pq[1],pq[2],pq[3])}
 else{p.set(ok(p.x)?p.x:0,ok(p.y)?p.y:300,ok(p.z)?p.z:0);v.set(0,0,0);q.set(0,0,0,1)}
 for(const k in st){const x=st[k];if(typeof x==='number'&&!ok(x))st[k]=0}
 for(const k in ctl){const x=ctl[k];if(typeof x==='number'&&!ok(x))ctl[k]=0}
 try{P.updateMatrixWorld(true)}catch(e){}
 if(hits>=4){hits=0;try{crash('비행 모델 오류')}catch(e){}}};
})();

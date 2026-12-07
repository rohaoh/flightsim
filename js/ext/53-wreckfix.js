/* 파손 때 끊김 완화 (화면 결과 동일)
   detach() 는 떨어져 나가는 날개/엔진을 통째로 복제하는데, 안에 든 항법등·스트로브 PointLight 도 같이 복제되어
   씬의 실제 조명 개수가 +2씩 늘어난다 → 모든 재질의 셰이더가 다시 컴파일(약 150개, 멈춤).
   복제된 조명 대신 원래 조명 객체를 잔해 쪽으로 옮겨 조명 개수를 그대로 유지한다
   (원래 날개/엔진은 숨겨지므로 어차피 그 조명은 꺼져 있었다. 기체는 reset() 때 새로 만들어진다). */
(function(){
if(/[?&]nowreckfix/.test(location.search))return;
const d0=window.detach;if(typeof d0!=='function')return;
function pair(a,b,out){if(a.isLight&&b.isLight)out.push([a,b]);const n=Math.min(a.children.length,b.children.length);for(let i=0;i<n;i++)pair(a.children[i],b.children[i],out)}
window.detach=detach=function(o){const n=S.children.length,vis=o&&o.visible,r=d0.apply(this,arguments);
 try{if(vis&&S.children.length>n){const c=S.children[S.children.length-1],L=[];pair(o,c,L);
  for(const[a,b]of L){if(!(a.isPointLight||a.isSpotLight)||a.castShadow||!b.parent)continue;const par=b.parent;a.position.copy(b.position);a.quaternion.copy(b.quaternion);a.scale.copy(b.scale);a.removeFromParent();par.add(a);par.remove(b)}}}catch(e){console.warn('[wreckfix]',e)}
 return r};

/* 기어 숨김/표시 상태의 셰이더 조합(약 70개)도 비행 시작 직후 한 번 미리 컴파일한다.
   안 하면 이륙 후 기어 접힘·착륙 직전 기어 내림·추락 때 처음 한 번씩 멈춘다. 화면 영향 없음(같은 프레임에 곧바로 다시 그려 덮어쓴다). */
{const r0=R.render;let wP=null,n=0,busy=false;
R.render=function(sc,cam){
 if(sc===S&&cam===C&&!busy&&typeof P!=='undefined'&&P){if(P!==wP){wP=P;n=0}
  if(++n===90&&typeof gearG!=='undefined'&&gearG&&!(st&&st.dead)){busy=true;const g=gearG.visible;gearG.visible=!g;try{r0.apply(this,arguments)}catch(e){}gearG.visible=g;busy=false}}
 return r0.apply(this,arguments)};}
})();

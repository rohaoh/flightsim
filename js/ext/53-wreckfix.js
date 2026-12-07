/* 파손·폭발 시 끊김 완화 (화면 결과 동일)
   detach() 가 날개/엔진을 복제할 때 안에 든 항법등·스트로브 PointLight 도 같이 복제되어 씬에 들어간다.
   이 조명은 PERF_LIGHT 의 관리 목록(LT.list)에 최대 약 2초 뒤에야 들어가므로, 그동안 실제 조명 개수가 바뀌어
   모든 재질의 셰이더가 다시 컴파일된다(멈춤). 복제 즉시 목록에 넣어 개수 단계 고정이 바로 적용되게 한다. */
(function(){
if(/[?&]nowreckfix/.test(location.search))return;
const d0=window.detach;if(typeof d0!=='function')return;
function reg(root){const L=window.PERF_LIGHT;if(!L||!L.list)return;root.traverse(o=>{if((o.isPointLight||o.isSpotLight)&&!o.castShadow&&!o.userData.lpad&&L.list.indexOf(o)<0)L.list.push(o)})}
window.detach=detach=function(o){const n=S.children.length,r=d0.apply(this,arguments);
 try{for(let i=n;i<S.children.length;i++)reg(S.children[i])}catch(e){}return r};
})();

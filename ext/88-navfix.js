/* ===== 맵 크기 변경·새 시드: 주소 쿼리(?seed=&size=)로 이동하지 않고 같은 주소를 다시 불러옴 =====
 - 일부 호스팅에서 쿼리가 붙은 요청이 페이지 대신 파일 다운로드(documents.txt 등)로 응답하는 문제 회피.
 - 값은 sessionStorage 'sim_nav' 에 담아 두고, 다시 열 때 index.html 앞부분(navRestore)이 history.replaceState 로
   쿼리를 주소에만 붙여(요청 없음) 기존 코드가 그대로 읽게 한 뒤, 다 읽고 나면 주소에서 다시 뺀다. */
(function(){
function go(q){try{sessionStorage.setItem('sim_nav',q)}catch(e){location.search=q;return}
 try{history.replaceState(null,'',location.pathname+location.hash)}catch(e){}location.reload()}
const sel=document.getElementById('mMap');if(sel)sel.onchange=()=>{try{localStorage.setItem('sim_map',sel.value)}catch(e){}go('?seed='+SEED+'&size='+sel.value)};
const tbr=document.getElementById('tbr');if(tbr)tbr.onclick=()=>go('?seed='+((Math.random()*1e9|0)+1)+'&size='+MAPKEY);
// 다시 연 뒤: 쿼리를 다 읽었으면 주소에서 제거(새로고침해도 쿼리 요청이 안 가게)
addEventListener('sim-ready',()=>{if(window.__navQ){try{history.replaceState(null,'',location.pathname+location.hash)}catch(e){}}});
})();

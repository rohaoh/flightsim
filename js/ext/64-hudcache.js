/* ===== 계기 숫자 갱신 최적화 =====
 - hud() 는 매 프레임 SPEED·ALT·V/S·HDG·FUEL·경고 문구의 textContent 를 다시 쓴다. 값이 같아도 글자 노드가 새로 만들어져
   스타일 재계산이 일어난다. 같은 글자면 쓰지 않도록 해당 요소의 textContent 만 감싼다(화면 결과는 동일).
 - 현재 글자 노드와 비교하므로 다른 곳에서 내용을 바꿔도 어긋나지 않는다. `?nohudcache` 로 끈다. */
(function(){'use strict';
if(/[?&]nohudcache/.test(location.search))return;
const d=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');if(!d||!d.set)return;
for(const id of['bSpd','bAlt','bVs','bHdg','bFu','al']){const e=document.getElementById(id);if(!e)continue;
 Object.defineProperty(e,'textContent',{configurable:true,get(){return d.get.call(this)},set(v){v=String(v);const c=this.firstChild;if(c&&c.nodeType===3&&!c.nextSibling&&c.data===v)return;d.set.call(this,v)}})}
})();

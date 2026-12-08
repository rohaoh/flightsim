/* ===== 상단 툴바 정리 =====
 버튼이 20개 가까이 한 줄로 늘어서 화면이 좁은 기기에서는 옆으로 밀어야 했다.
 - 자주 쓰는 것(메인·금액·소리·시간·시점·Flight Pad·도움말)만 줄에 남기고, 나머지는 '더보기' 패널(아이콘+이름 격자)로 옮긴다.
 - 버튼 자체를 옮기므로 id·이벤트·켜짐 표시·숨김 처리가 그대로 동작한다. 기능은 하나도 줄지 않는다.
 - 나중에 다른 모듈이 추가하는 버튼도 자동으로 패널에 들어간다. `?oldtoolbar` 로 끈다. */
(function(){'use strict';
if(/[?&]oldtoolbar/.test(location.search))return;
const tb=document.getElementById('tb');if(!tb)return;
const KEEP=new Set(['tbc','tbmain','tbmo','tbm','tbs','tbff','tbf','tbt','tbh','tbmore']);
const css=document.createElement('style');
const ic="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2.6' stroke-linecap='round'><path d='M5 12h.01M12 12h.01M19 12h.01'/></svg>";
css.textContent=`[data-ic="more"]{--m:url("data:image/svg+xml,${encodeURIComponent(ic)}")}
#tbpanel{position:fixed;top:calc(var(--sa,0px) + 52px);right:calc(var(--sr,0px) + 6px);z-index:30;display:none;grid-template-columns:repeat(3,minmax(84px,1fr));gap:6px;padding:8px;width:min(340px,calc(100vw - 12px));max-height:calc(100vh - var(--sa,0px) - 64px);overflow-y:auto;background:rgba(8,14,22,.92);border:1px solid #ffffff30;border-radius:14px;box-shadow:0 10px 30px #0009;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
#tbpanel.open{display:grid}
#tbpanel button{background:linear-gradient(180deg,#3f4a56dd,#222a31ee);border:1px solid #ffffff30;color:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-width:0;width:auto;height:auto;min-height:56px;padding:7px 4px;font-size:11px;line-height:1.2;white-space:normal;text-align:center;border-radius:10px}
#tbpanel button.ico{font-size:11px;width:auto}
#tbpanel button::before{width:20px;height:20px}
#tbpanel button:not([data-ic])::before{display:none}
#tbpanel button.on{outline:2px solid #0a84ff;background:#0a84ff44}
#tb.fold~#tbpanel{display:none!important}
#tbmore.on{background:linear-gradient(180deg,#0a84ff,#0a5bb0)}
#tbmore .n{position:absolute;top:2px;right:3px;min-width:14px;height:14px;border-radius:7px;background:#ff9f0a;color:#000;font-size:10px;line-height:14px;font-weight:800;padding:0 3px}
#tbmore{position:relative}`;
document.head.appendChild(css);
const more=document.createElement('button');more.id='tbmore';more.className='keep';more.title='더보기 — 배치·HUD·계기·기체등·줌·그래픽·MCDU·날씨·지상 조업 등';more.dataset.ic='more';
const pan=document.createElement('div');pan.id='tbpanel';
const ib=tb.insertBefore;tb.insertBefore=function(n,ref){return ref&&ref.parentNode!==tb?tb.appendChild(n):ib.call(tb,n,ref)};
tb.after(pan);tb.appendChild(more);
const label=b=>{if(!b.textContent.trim()||b.classList.contains('ico')&&!/\S{2,}/.test(b.textContent)){const t=(b.title||'').replace(/\s*[\(—].*$/,'').trim();if(t){b.dataset.lbl=t;if(!b.textContent.trim())b.textContent=t}}};
function sweep(){for(const b of [...tb.children]){if(b.tagName!=='BUTTON'||KEEP.has(b.id)||b.classList.contains('keep'))continue;label(b);pan.appendChild(b)}badge()}
function badge(){const n=pan.querySelectorAll('button.on').length;let s=more.querySelector('.n');if(n){if(!s){s=document.createElement('i');s.className='n';more.appendChild(s)}s.textContent=n}else if(s)s.remove()}
new MutationObserver(sweep).observe(tb,{childList:true});
new MutationObserver(badge).observe(pan,{subtree:true,attributes:true,attributeFilter:['class'],childList:true});
sweep();
const close=()=>{pan.classList.remove('open');more.classList.remove('on')};
more.onclick=e=>{e.stopPropagation();const o=pan.classList.toggle('open');more.classList.toggle('on',o)};
document.addEventListener('pointerdown',e=>{if(pan.classList.contains('open')&&!pan.contains(e.target)&&e.target!==more&&!more.contains(e.target))close()},true);
addEventListener('keydown',e=>{if(e.key==='Escape')close()});
})();

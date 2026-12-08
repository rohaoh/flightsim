/* ===== 일시정지 =====
 - ` (백틱) 또는 Pause 키: 비행·정비·정산 시간이 모두 멈춘다(카메라 돌려보기는 가능). 다시 누르면 이어서.
 - 빨리감기(ff)·슬로모션 값을 보관했다가 되돌리고, 소리(WebAudio)와 관제 음성도 같이 멈춘다.
 - 메뉴로 나가거나 빨리감기/슬로모션 버튼을 누르면 자동으로 풀린다(그때 고른 값이 우선). `?nopause` 로 끈다. */
(function(){'use strict';
if(/[?&]nopause/.test(location.search)||typeof ff==='undefined')return;
let on=false,sf=1,ss=0;
const bd=document.createElement('div');bd.id='pzBadge';bd.textContent='일시정지 · ` 키로 계속';
const css=document.createElement('style');css.textContent='#pzBadge{position:fixed;left:50%;top:max(64px,calc(env(safe-area-inset-top) + 56px));transform:translateX(-50%);z-index:9000;display:none;padding:9px 20px;border-radius:999px;background:#0b1a27e8;border:1px solid #7dd3fc88;color:#e6f6ff;font:700 14px/1.2 system-ui,sans-serif;letter-spacing:.03em;pointer-events:none;box-shadow:0 6px 24px #0008}#pzBadge.on{display:block}';
document.head.appendChild(css);document.body.appendChild(bd);
function set(v,force){if(v===on)return;if(!force&&window.PAUSE&&PAUSE.lock&&PAUSE.lock()){try{toast(PAUSE.lockMsg||'지금은 일시정지를 바꿀 수 없어요','w')}catch(e){}return}
 if(v){if((typeof inMenu!=='undefined'&&inMenu)||(typeof loading!=='undefined'&&loading)||(typeof st!=='undefined'&&st&&st.dead))return;
  on=true;sf=ff;ss=slow;ff=1e-4;slow=0;try{if(window.snd&&snd.c&&snd.c.state==='running')snd.c.suspend()}catch(e){}try{speechSynthesis.pause()}catch(e){}}
 else{on=false;if(ff===1e-4)ff=sf;if(!slow)slow=ss;try{if(window.snd&&snd.c&&snd.c.state==='suspended')snd.c.resume()}catch(e){}try{speechSynthesis.resume()}catch(e){}}
 bd.classList.toggle('on',on);if(!force)try{toast(on?'일시정지':'계속','')}catch(e){}}
addEventListener('keydown',e=>{if(e.code!=='Backquote'&&e.code!=='Pause')return;const t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT'||(e.target&&e.target.isContentEditable))return;
 if(e.repeat){e.preventDefault();return}e.preventDefault();e.stopImmediatePropagation();set(!on)},true);
// 일시정지 중 빨리감기/슬로모션 버튼을 누르면(ff·slow 값이 바뀜) 그 선택을 존중하고 일시정지만 푼다
setInterval(()=>{if(!on)return;if((typeof inMenu!=='undefined'&&inMenu)||(typeof loading!=='undefined'&&loading)||(st&&st.dead)){set(false);return}
 if(ff!==1e-4||slow){on=false;bd.classList.remove('on');try{if(snd.c.state==='suspended')snd.c.resume()}catch(e){}try{speechSynthesis.resume()}catch(e){}}},200);
// 터치 기기(키보드 없음)에서도 쓸 수 있게 툴바 버튼을 둔다
{const tb=document.getElementById('tb');if(tb){const svg="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2.4' stroke-linecap='round'><path d='M8 5v14M16 5v14'/></svg>";
 const st_=document.createElement('style');st_.textContent='[data-ic="pause"]{--m:url("data:image/svg+xml,'+encodeURIComponent(svg)+'")}';document.head.appendChild(st_);
 const b=document.createElement('button');b.id='tbpz';b.type='button';b.dataset.ic='pause';b.textContent='정지';b.title='일시정지 (` 키)';
 b.onclick=()=>set(!on);tb.insertBefore(b,document.getElementById('tbzi')||null);
 setInterval(()=>b.classList.toggle('on',on),250)}}
window.PAUSE={toggle:()=>set(!on),get on(){return on},set:v=>set(!!v,1),lock:null,lockMsg:'',note:t=>{bd.textContent=t||'일시정지 · ` 키로 계속'}};
})();

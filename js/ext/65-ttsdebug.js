/* ===== 음성 진단 화면 (?ttsdebug) =====
 iPad 등 기기에서 음성이 왜 안 나오는지 보려고, 발화 호출·시작·끝·오류와 상태를 화면 왼쪽 아래에 시간순으로 보여 준다.
 주소 끝에 &ttsdebug 를 붙였을 때만 동작(평소엔 아무 영향 없음). 패널을 누르면 접고 펼친다. */
(function(){'use strict';
if(!/[?&]ttsdebug/.test(location.search))return;
const SS=window.speechSynthesis;const box=document.createElement('pre');
box.style.cssText='position:fixed;left:4px;bottom:4px;z-index:99998;margin:0;max-width:94vw;max-height:46vh;overflow:hidden;padding:6px 8px;border-radius:8px;background:#000c;color:#9ef0b0;font:11px/1.35 ui-monospace,Menlo,monospace;white-space:pre-wrap;word-break:break-all;pointer-events:auto';
document.body.appendChild(box);let L=[],open=true;const t0=performance.now();
const ua=()=>{try{const u=navigator.userActivation;return u?(u.isActive?'A':'a')+(u.hasBeenActive?'H':'h'):'?'}catch(e){return'?'}};
function log(m){L.push(((performance.now()-t0)/1000).toFixed(1)+' '+m);if(L.length>16)L.shift();draw()}
function draw(){box.textContent=open?L.join('\n'):'[진단 접힘 - 누르면 펼침]'}
box.addEventListener('click',e=>{open=!open;draw();e.stopPropagation()});
if(!SS){log('speechSynthesis 없음');return}
const nat=n=>{try{return Object.getOwnPropertyDescriptor(SpeechSynthesis.prototype,n).get.call(SS)}catch(e){return'?'}};
const ver=()=>'mode='+(window.__ttsMode||0)+' v='+(SS.getVoices()||[]).length+' nat(sp='+(nat('speaking')?1:0)+',pe='+(nat('pending')?1:0)+',pa='+(nat('paused')?1:0)+') ctx='+((window.snd&&snd.c&&snd.c.state)||'-')+' mute='+(window.snd&&snd.mute?1:0)+' ok='+(window.snd&&snd.ok?1:0);
log('진단 시작 UA='+ua()+' '+ver());
const sp0=SS.speak.bind(SS);
SS.speak=function(u){try{const id=Math.random().toString(36).slice(2,5),tx=String(u.text).slice(0,22);
  log('speak#'+id+' "'+tx+'" vol='+u.volume+' voice='+(u.voice?u.voice.name:'기본')+' act='+ua());
  ['start','end','error','pause','resume'].forEach(k=>u.addEventListener(k,e=>log('  #'+id+' '+k+(k==='error'?' '+e.error:''))))}catch(e){}
 return sp0(u)};
const cn0=SS.cancel.bind(SS);SS.cancel=function(){log('cancel()');return cn0()};
if(typeof say==='function'){const s1=say;window.say=say=function(t,g,pr,o){const r=s1.apply(this,arguments);log('say("'+String(t).slice(0,18)+'") → '+(r?'발화':'무시됨')+' mute='+(window.snd&&snd.mute?1:0)+' ok='+(window.snd&&snd.ok?1:0));return r}}
addEventListener('error',e=>log('JS오류 '+String(e.message).slice(0,60)));
['touchend','click','keydown'].forEach(t=>addEventListener(t,()=>log('입력:'+t+' act='+ua()),{capture:true,passive:true}));
setInterval(()=>log(ver()),5000);
})();

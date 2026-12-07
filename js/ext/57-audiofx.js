/* 소리 보정 2가지 (기존 snd 오디오 그래프를 감싸서 적용)
   1) 객실 안(CABV.on)에서는 소리가 먹먹하게: 고음을 깎고 저음 웅웅거림을 살짝 키움(부드럽게 전환)
   2) 엔진 소리가 한결같지 않게: 느리게 흔들리는 작은 변화(크기 ±6%, 음높이 ±30센트)
   ?noaudiofx 로 끔. */
(function(){
if(/[?&]noaudiofx/.test(location.search))return;
let done=false,lp,ls,vg,x1=0,x2=0,x3=0;
function setup(){if(done)return true;if(typeof snd==='undefined'||!snd.ok||!snd.c||!snd.mg||!snd.eg||!snd.tg)return false;
 const c=snd.c;
 lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=22000;lp.Q.value=.6;
 ls=c.createBiquadFilter();ls.type='lowshelf';ls.frequency.value=220;ls.gain.value=0;
 vg=c.createGain();vg.gain.value=1;
 try{snd.mg.disconnect();snd.mg.connect(ls);ls.connect(lp);lp.connect(c.destination)}catch(e){try{snd.mg.connect(c.destination)}catch(_){}return done=true}
 try{snd.eg.disconnect();snd.tg.disconnect();snd.eg.connect(vg);snd.tg.connect(vg);vg.connect(snd.mg)}catch(e){try{snd.eg.connect(snd.mg);snd.tg.connect(snd.mg)}catch(_){}}
 done=true;return true}
window.AUDIOFX={lp:()=>lp,ls:()=>ls,vg:()=>vg,ok:()=>done};let cab=-1;
setInterval(()=>{try{if(!setup())return;const c=snd.c,t=c.currentTime;
 const inCab=!!(window.CABV&&CABV.on);
 if(inCab!==cab){cab=inCab;lp.frequency.setTargetAtTime(inCab?520:22000,t,.18);ls.gain.setTargetAtTime(inCab?5:0,t,.18);lp.Q.value=inCab?.9:.6}
 // 엔진 소리 변화(평균으로 돌아가는 느린 무작위 흔들림)
 x1+=(Math.random()-.5)*.5-x1*.09;x2+=(Math.random()-.5)*.5-x2*.09;x3+=(Math.random()-.5)*.5-x3*.09;
 x1=Math.max(-1,Math.min(1,x1));x2=Math.max(-1,Math.min(1,x2));x3=Math.max(-1,Math.min(1,x3));
 vg.gain.setTargetAtTime((inCab?.8:1)*(1+.06*x1),t,.25);
 if(snd.nf&&snd.nf.detune)snd.nf.detune.setTargetAtTime(30*x2,t,.25);
 if(snd.to&&snd.to.detune)snd.to.detune.setTargetAtTime(20*x3,t,.25)}catch(e){}},130);
})();

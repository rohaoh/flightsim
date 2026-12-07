/* 게임 시작하면 스피커(미디어 재생) 채널을 차지하고, 창을 떠났다 돌아와도 다시 차지한다. (통화/수신기 경로가 아니라 스피커)
   - navigator.audioSession.type='playback' : 미디어 재생 세션(스피커, 무음 스위치 무시, 다른 앱 소리 중단) 지원 브라우저에서
   - 소리 없는 오디오를 계속 반복 재생해 세션을 유지
   - 화면이 다시 보이거나 포커스가 돌아오거나 오디오가 멈추면(suspended/interrupted) 즉시 되살림
   ?noaudiosession 로 끔. */
(function(){
if(/[?&]noaudiosession/.test(location.search))return;
let el=null,claimed=false;
function wav(){const sr=8000,n=sr,b=new DataView(new ArrayBuffer(44+n*2));const w=(o,s)=>{for(let i=0;i<s.length;i++)b.setUint8(o+i,s.charCodeAt(i))};
 w(0,'RIFF');b.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,sr,true);b.setUint32(28,sr*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,'data');b.setUint32(40,n*2,true);
 for(let i=0;i<n;i++)b.setInt16(44+i*2,(i&1)?1:-1,true); // 진폭 1/32768: 들리지 않지만 '재생 중'으로 취급됨
 return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
function session(){try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch(e){}}
function keep(){if(!el){try{el=new Audio(wav());el.loop=true;el.volume=1;el.setAttribute('playsinline','');el.preload='auto';el.addEventListener('pause',()=>{if(claimed&&!document.hidden)setTimeout(()=>{try{el.play()}catch(e){}},200)})}catch(e){return}}
 try{const p=el.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function media(){try{if('mediaSession' in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:'FlightSim',artist:'FlightSim'});navigator.mediaSession.playbackState='playing'}}catch(e){}}
function claim(){session();try{if(typeof snd!=='undefined'){snd.init();if(snd.c&&snd.c.state!=='running'){const p=snd.c.resume();if(p&&p.catch)p.catch(()=>{})}
  if(snd.c&&!snd.c.__ac){snd.c.__ac=1;snd.c.addEventListener('statechange',()=>{if(claimed&&snd.c.state!=='running')setTimeout(()=>{if(!document.hidden)claim()},150)})}}}catch(e){}
 keep();media();claimed=true}
window.AUDIOCLAIM={claim,on:()=>claimed};
// 게임 시작(메뉴의 시작 버튼) 때 자동으로
if(typeof menuStart==='function'){const m0=menuStart;window.menuStart=menuStart=function(){try{claim()}catch(e){}return m0.apply(this,arguments)}}
// 창으로 돌아오거나 입력이 있을 때마다 다시 확인
const back=()=>{if(claimed&&!document.hidden)claim()};
document.addEventListener('visibilitychange',back);addEventListener('pageshow',back);addEventListener('focus',back);
['pointerdown','touchend','keydown'].forEach(t=>addEventListener(t,back,{capture:true,passive:true}));
setInterval(()=>{if(claimed&&!document.hidden&&((typeof snd!=='undefined'&&snd.c&&snd.c.state!=='running')||(el&&el.paused)))claim()},2000);
})();

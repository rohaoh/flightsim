/* G 표시(0.0G 형식) + 기동이 거칠 때 배경으로 작게 들리는 기체 삐걱 소리.
   G = 기체가 느끼는 수직 하중배수. 속도 변화(가속도)에서 중력을 더해 기체 위쪽 방향 성분으로 계산(수평 비행 1.0G, 당기면 +, 밀면 -).
   ?nogforce 로 끔. */
(function(){
if(/[?&]nogforce/.test(location.search))return;
const bigR=document.getElementById('bigR');
if(bigR&&!document.getElementById('bG')){
 const stl=document.createElement('style');stl.textContent='#bigR{grid-template-columns:repeat(6,minmax(0,1fr))}#bigR #bG{transition:color .15s}#bigR .gbox i{margin-left:0}';document.head.appendChild(stl);
 const d=document.createElement('div');d.className='gbox';d.innerHTML='<small>G-FORCE</small><b id="bG">1.0</b><i>G</i>';bigR.appendChild(d)}
const bG=document.getElementById('bG');
const up=new THREE.Vector3(),a=new THREE.Vector3(),pv=new THREE.Vector3();
let pt=0,g=1,has=false,pst=null,shown='',rate=0,pg=1,cd=0;
const G=window.GFORCE={g:1,rate:0,creak:s=>creak(s)};
function step(){requestAnimationFrame(step);
 if(typeof st==='undefined'||!st||!st.v||typeof P==='undefined'||!P)return;
 const t=performance.now(),dt=(t-pt)/1000;pt=t;if(st!==pst){pst=st;has=false}
 if(!(dt>0)||dt>.25||!has){pv.copy(st.v);has=true;return}
 const k=(typeof ff==='number'&&ff>1)?ff:1;
 a.copy(st.v).sub(pv).divideScalar(dt*k);pv.copy(st.v);a.y+=9.81;
 up.set(0,1,0).applyQuaternion(P.quaternion);
 let n=a.dot(up)/9.81;if(!isFinite(n))n=1;n=Math.max(-3,Math.min(7,n)); // 접지 순간 같은 한 프레임 튐은 상한으로 눌러둠
 g+=(n-g)*Math.min(1,dt/.15);G.g=g;
 G.rate+=((Math.abs(g-pg)/dt)-G.rate)*Math.min(1,dt/.3);pg=g;
 if(bG){const s=(Math.abs(g)<.05?0:g).toFixed(1);if(s!==shown){shown=s;bG.textContent=s;bG.style.color=(g>3.5||g<-1)?'#ff4538':(g>2.2||g<.2)?'#ffb020':''}}
 creakTick(dt)}
/* ---- 삐걱 소리: 하중이 1G 에서 많이 벗어나거나 하중이 빠르게 변할 때 가끔, 작게 ---- */
function creak(s){const c=snd.c;if(!c||!snd.ok||snd.mute||!snd.nb||!snd.mg)return;
 const t=c.currentTime,dur=.4+Math.random()*.7,f0=120+Math.random()*300,vol=.01+.035*s;
 const src=c.createBufferSource();src.buffer=snd.nb;src.loop=true;
 const bp=c.createBiquadFilter();bp.type='bandpass';bp.Q.value=12+Math.random()*10;bp.frequency.setValueAtTime(f0,t);bp.frequency.linearRampToValueAtTime(f0*(1+(Math.random()-.35)*.6),t+dur);
 const gn=c.createGain();gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(vol,t+dur*.3);gn.gain.linearRampToValueAtTime(0,t+dur);
 const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=14+Math.random()*24;lg.gain.value=vol*.45;lfo.connect(lg);lg.connect(gn.gain); // 떨리는 마찰 느낌
 src.connect(bp);bp.connect(gn);gn.connect(snd.mg);
 src.start(t,Math.random()*1.5);lfo.start(t);src.stop(t+dur+.05);lfo.stop(t+dur+.05)}
function creakTick(dt){cd-=dt;if(cd>0)return;if(!st.air||st.dead){cd=.5;return}
 const s=Math.min(1,Math.max(0,(Math.abs(G.g-1)-.45)/1.6)+Math.min(.5,G.rate*.12));
 if(s<.12){cd=.4;return}
 creak(Math.min(1,s));cd=(.5+Math.random()*1.6)/(.4+s)}
requestAnimationFrame(step);
})();

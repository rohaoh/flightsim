/* ===== TTS 음성 개선 =====
 - 음성 품질 순위: Natural/Neural/Online/Enhanced/Premium/Google 음성 우선, macOS 장난 음성(Bubbles·Zarvox 등) 제외
 - ATC: 관제소(GROUND/TOWER/DEPARTURE/APPROACH/CENTER)마다 서로 다른 좋은 음성 배정(부족하면 같은 음성 + 속도 차이)
 - 무전 느낌: 관제 송신 시작/끝에 짧은 스켈치(잡음) — WebAudio, 음소거면 무음
 - 발음 보정: QNH·ILS·ATIS·kt·FL·RWY 등 약어, 한국어 문장은 가장 좋은 한국어 음성으로
 - 크롬 장문 끊김 방지(일시정지/재개 keepalive)
 기존 say()/VO 를 감싸서 동작(호출 방식 그대로). */
(function(){'use strict';
const SS=window.speechSynthesis;if(!SS||typeof say!=='function')return;
const BAD=/espeak|festival|robot|compact|novelty|bad news|bubbles|whisper|zarvox|trinoids|cellos|boing|organ|bells|good news|jester|hysterical|albert|fred|junior|kathy|ralph|superstar|bahh|wobble|grandma|grandpa|rocko|eddy|flo\b|reed|sandy|shelley/;
function score(v,lang){const n=(v.name+' '+v.voiceURI).toLowerCase(),L=v.lang||'';let s=0;
 if(lang==='en'){if(!/^en/i.test(L))return-1;s+=/^en[-_](us)/i.test(L)?30:/^en[-_](gb|au|ie|ca)/i.test(L)?26:18}else if(lang==='ko'){if(!/^ko/i.test(L))return-1;s+=30}
 if(/natural|neural/.test(n))s+=70;if(/online/.test(n))s+=30;if(/premium/.test(n))s+=45;if(/enhanced/.test(n))s+=35;if(/google/.test(n))s+=40;
 if(/samantha|alex|daniel|karen|moira|tessa|serena|aaron|nicky|evan|zoe|ava|allison|tom|susan|aria|jenny|guy|davis|ryan|sonia|libby|natasha|william|yuna|sora|minsu|heami|sunhi|injoon/.test(n))s+=22;
 if(BAD.test(n))s-=200;if(v.localService)s+=3;return s}
const TTSV=window.TTSV={en:[],ko:null,map:{},
 refresh(){const L=SS.getVoices()||[];if(!L.length)return;this.en=L.map(v=>[v,score(v,'en')]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]).map(a=>a[0]);
  const k=L.map(v=>[v,score(v,'ko')]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]);this.ko=k.length?k[0][0]:null;this.map={};
  if(typeof VO!=='undefined'&&this.en[0]){VO.v=this.en[0];VO.ko=false;VO.ready=true}},
 // 관제소별 음성: 가능한 한 서로 다른 음성(같은 이름 제외), 기장 콜아웃 음성(en[0])은 마지막에 재사용
 STN:['TOWER','GROUND','APPROACH','DEPARTURE','CENTER'],
 forStation(stn){if(!this.en.length)this.refresh();if(!this.en.length)return null;if(this.map[stn])return this.map[stn].v;
  const pool=this.en.length>1?this.en.slice(1).concat(this.en[0]):this.en,used=new Set(Object.values(this.map).map(o=>o.v.name)),i=this.STN.indexOf(stn);
  let v=pool.find(x=>!used.has(x.name))||pool[(i<0?0:i)%pool.length];this.map[stn]={v};return v},
 cfg(stn){const base={GROUND:[1.0,1],TOWER:[.98,1],DEPARTURE:[1.03,1],APPROACH:[1.0,1],CENTER:[.95,1]}[stn]||[1,1];const v=this.forStation(stn),dup=v&&Object.values(this.map).filter(o=>o.v===v).length>1;
  const nat=v&&/natural|neural|online|premium|enhanced|google/i.test(v.name);return{voice:v,rate:base[0]*(dup?1+(this.STN.indexOf(stn)-2)*.04:1),pitch:nat?1:(dup?.9+this.STN.indexOf(stn)*.05:1)}}};
TTSV.refresh();SS.addEventListener?SS.addEventListener('voiceschanged',()=>TTSV.refresh()):0;
{const oc=SS.onvoiceschanged;SS.onvoiceschanged=function(){try{oc&&oc.apply(this,arguments)}catch(e){}TTSV.refresh()}}

/* ---- 발음 보정 ---- */
function fix(t){return String(t)
 .replace(/\bQNH\b/g,'Q N H').replace(/\bILS\b/g,'I L S').replace(/\bATIS\b/g,'atis').replace(/\bVOR\b/g,'V O R').replace(/\bRWY\b/gi,'runway')
 .replace(/\bFL\s?(\d{2,3})\b/g,(m,n)=>'flight level '+n.split('').join(' ')).replace(/(\d)\s?kts?\b/gi,'$1 knots').replace(/\bft\b/g,'feet').replace(/\bNM\b/g,'miles')
 .replace(/\bATC\b/g,'A T C').replace(/\bGPWS\b/g,'G P W S').replace(/\s+,/g,',')}
const HANGUL=/[가-힣]/;

/* ---- 스켈치(무전 잡음) ---- */
let nb=null;function squelch(vol){try{if(typeof snd==='undefined'||snd.mute||!snd.c)return;const c=snd.c;if(!nb){nb=c.createBuffer(1,Math.floor(c.sampleRate*.12),c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)}
 const s=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();s.buffer=nb;bp.type='bandpass';bp.frequency.value=2200;bp.Q.value=.8;g.gain.value=vol||.07;s.connect(bp);bp.connect(g);g.connect(c.destination);s.start()}catch(e){}}

/* ---- say 감싸기 ---- */
const s0=say;let ka=0;
window.say=say=function(t,gap,pr,o){let x=t;const ko=HANGUL.test(String(t));
 if(!ko&&!/^\d+$/.test(String(t)))x=fix(t);
 if(ko&&TTSV.ko){o=Object.assign({},o||{},{voice:TTSV.ko,rate:(o&&o.rate)||1.02,pitch:1})}
 const atc=!!(o&&(o.voice!==undefined||o.onend));
 if(atc&&o&&o.onend){const e0=o.onend;o=Object.assign({},o,{onend:function(){squelch(.05);return e0.apply(this,arguments)}})}
 const r=s0(x,gap,pr,o);
 if(r){if(atc)squelch(.07);clearInterval(ka);const v=(o&&o.voice)||(typeof VO!=='undefined'&&VO.v);if(v&&!v.localService)ka=setInterval(()=>{if(!SS.speaking){clearInterval(ka);return}SS.pause();SS.resume()},9000)}
 return r};
console.info('[TTS] voices',TTSV.en.slice(0,5).map(v=>v.name),'ko',TTSV.ko&&TTSV.ko.name);
})();

/* ===================== 3D 조종석 (실제 여객기 콕핏) ===================== */
let CKT=null,CK=null,CKBR=1,CKBI=0,MCDR=null,CKQ=-1,CKQU=0,CKQS=0,CKQW=0,CKQB=null,CKEX=1,CKEF=0,FLE=null,FLG=0,MWACK='',WPM=0,WPPH=0;
const CKQN=['낮음','보통','높음'];
function ckErr(e){console.error(e);if(CKEF++<3)try{showErr('콕핏: '+(e&&e.message||e)+' | '+String(e&&e.stack||'').split('\n').slice(1,3).join(' ').slice(0,200))}catch(_){}}
function ckRender(){if(GLLOST)return;const e0=R.toneMappingExposure;R.toneMappingExposure=e0*CKEX;try{R.render(S,C)}catch(e){ckErr(e)}R.toneMappingExposure=e0}
const GFXN={low:'낮음',mid:'보통',high:'높음'};let GFXB=null;
/* 전체 그래픽 옵션: 높음 = 기존 최고 품질(자동 하향 없음) · 낮음 = 반사/광택/후광 단순화 + 렌더 해상도·그림자 해상도 축소 */
function gfxApply(){CKQ={low:0,mid:1,high:2}[GFX];try{uiMode(UIM,0)}catch(_){}try{sunL.castShadow=GFX!='low'}catch(_){}try{if(P)P.traverse(o=>{if(o.isMesh&&o.material&&o.material.envMapIntensity!==undefined&&o.material.envMapIntensity!==2)o.material.envMapIntensity=[1.15,.7,.18][tod]*envK()})}catch(_){}if(GFXB){GFXB.textContent='그래픽: '+GFXN[GFX];GFXB.classList.toggle('on',GFX=='high')}}
function gfxSet(v,user){v=(v=='low'||v=='mid')?v:'high';if(v==GFX)return;GFX=v;Object.assign(GQ,{low:{dm:.5,cs:[32,24],tr:.3,pr:1,sh:1024},mid:{dm:.75,cs:[48,32],tr:.6,pr:1.5,sh:2048},high:{dm:1,cs:[64,40],tr:1,pr:2,sh:4096}}[v]);try{localStorage.setItem('sim_gfx',v)}catch(_){}CKQ={low:0,mid:1,high:2}[v];gfxApply();const sl=$('mGfx');if(sl)sl.value=v;if(user)try{toast('그래픽 '+GFXN[v]+' 적용 · 지형/나무 밀도는 다음 실행부터','g')}catch(_){}}
function gfxInit(){if(GFXB)return;const b=document.createElement('button');b.id='tbg';b.title='그래픽 단계 (낮음 → 보통 → 높음, 맵 해상도 포함)';b.dataset.ic='gauge';b.onclick=()=>gfxSet(GFX=='low'?'mid':GFX=='mid'?'high':'low',1);const a=$('tbv');if(a)a.before(b);else $('tb').appendChild(b);GFXB=b;gfxApply();const sl=$('mGfx');if(sl){sl.value=GFX;sl.onchange=()=>gfxSet(sl.value,1)}}
function ckQual(on){if(CKQ<0)CKQ={low:0,mid:1,high:2}[GFX]}
let CKQN_=0;
/* 외부 시점 간이 가상 보드 (#ckb) 켜기/끄기 */
function vbInit(){const b=document.createElement('button');b.id='tbvb';b.textContent='가상 보드';b.title='외부 시점 간이 가상 보드 켜기/끄기';b.dataset.ic='gauge';b.classList.toggle('on',!!VB);b.onclick=()=>{VB^=1;try{localStorage.setItem('sim_vb',VB?'1':'0')}catch(_){}b.classList.toggle('on',!!VB);toast('가상 보드 '+(VB?'ON':'OFF'))};const a=$('tbp');if(a)a.after(b);else $('tb').appendChild(b);
 const ck=$('cockpit'),sp=$('vbSpl');
 setInterval(()=>{try{if(!st||!ap)return;const bd=document.body.style,r=ck.getBoundingClientRect(),vis=getComputedStyle(ck).display!='none'&&r.height>0;if(vis)bd.setProperty('--bh',Math.round(innerHeight-r.top+6)+'px');else bd.removeProperty('--bh');
  const S={wiper:WPM>0,ap:!!ap.on,lnav:!!ap.nav,e0:!st.cut[0],e1:!st.cut[1],fuel:!!st.fsys,mute:!!snd.mute,gear:!!st.gt,flap:st.flap>0,spl:st.spl>0,splm:st.spl>0};
  document.querySelectorAll('#ckb button').forEach(x=>x.classList.toggle('on',!!S[x.dataset.f]));if(sp)sp.textContent='에어브레이크 '+(st.spl|0)+'/3'}catch(_){}},250)}
function ckFilm(on){return;if(!FLE){FLE=document.createElement('div');FLE.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:3;display:none;overflow:hidden';
 const gr=document.createElement('canvas');gr.width=gr.height=160;const g=gr.getContext('2d'),im=g.createImageData(160,160);for(let i=0;i<im.data.length;i+=4){const w=Math.random()<.5?255:0;im.data[i]=im.data[i+1]=im.data[i+2]=w;im.data[i+3]=Math.random()*40}g.putImageData(im,0,0);
 const a=document.createElement('div');a.style.cssText='position:absolute;inset:-80px;background:url('+gr.toDataURL()+')';
 FLE.appendChild(a);document.body.appendChild(FLE);FLE._g=a}
 const v=on&&cm==1&&!st.dead&&CKQ==2;FLE.style.display=v?'block':'none';
 if(v&&(++FLG%2==0))FLE._g.style.transform='translate('+(-Math.random()*70|0)+'px,'+(-Math.random()*70|0)+'px)'}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function pbtn(g,x,y,w,h,col,glow){const r=Math.min(w,h)*.2;
 g.fillStyle='#050607';rr(g,x-3,y-3,w+6,h+6,r+2);g.fill();
 g.save();if(glow){g.shadowColor=col;g.shadowBlur=10}g.fillStyle=col;rr(g,x,y,w,h,r);g.fill();g.restore();
 const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'rgba(255,255,255,.4)');gr.addColorStop(.45,'rgba(255,255,255,.04)');gr.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=gr;rr(g,x,y,w,h,r);g.fill();
 g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=1;rr(g,x+1,y+1,w-2,h-2,r);g.stroke();
 g.fillStyle='rgba(255,255,255,.38)';g.fillRect(x+w*.18,y+2,w*.64,1.5)}
function tog(g,x,y,up,col){
 g.fillStyle='#0a0d0f';rr(g,x-2,y-2,24,42,4);g.fill();
 g.save();g.shadowColor=col;g.shadowBlur=6;g.fillStyle=col;rr(g,x+2,y+2,16,9,2);g.fill();g.restore();
 g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x+3,y+3,14,2);
 const cy=y+23;g.fillStyle='#1b2024';g.beginPath();g.arc(x+10,cy,7,0,7);g.fill();g.strokeStyle='#5d676e';g.lineWidth=1.5;g.stroke();
 const ty=up?y+14:y+32,gr=g.createLinearGradient(x+6,0,x+14,0);gr.addColorStop(0,'#8c969d');gr.addColorStop(.45,'#f1f5f7');gr.addColorStop(1,'#59636a');
 g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x+8,Math.min(ty,cy)+2,6,Math.abs(cy-ty));
 g.fillStyle=gr;g.fillRect(x+7,Math.min(ty,cy),6,Math.abs(cy-ty));
 g.beginPath();g.arc(x+10,ty,4.2,0,7);g.fillStyle=gr;g.fill();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(x+9,ty-1,1.4,0,7);g.fill()}
let GLE=null;const GV=new THREE.Vector3(),GP=new THREE.Vector3();
let VGE=null;function ckVig(on){if(!VGE){VGE=document.createElement('div');VGE.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:3;display:none;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 50%,rgba(0,0,0,.55) 100%)';document.body.appendChild(VGE)}
 const v=on&&cm==1&&!st.dead&&GFX!='low';VGE.style.display=v?'block':'none';if(v)VGE.style.opacity=[.75,.85,1][tod]}
function ckGlareHide(){if(GLE)GLE.style.display='none'}
function ckGlare(on){if(!GLE){GLE=document.createElement('div');GLE.style.cssText='position:fixed;left:0;top:0;width:90vmin;height:90vmin;margin:-45vmin 0 0 -45vmin;border-radius:50%;pointer-events:none;z-index:4;mix-blend-mode:screen;display:none;background:radial-gradient(circle,rgba(255,250,225,.95) 0,rgba(255,236,190,.55) 9%,rgba(255,220,160,.2) 26%,rgba(255,210,140,0) 62%)';document.body.appendChild(GLE)}
 if(!on||cm!=1||st.dead||GFX=='low'){GLE.style.display='none';return}
 C.getWorldDirection(GV);const d=SUND.dot(GV),k=Math.max(0,(d-.35)/.65);const inten=Math.pow(k,1.4)*[1,.6,.12][tod];
 if(inten<.01){GLE.style.display='none';return}
 GP.copy(C.position).addScaledVector(SUND,1000).project(C);GLE.style.left=((GP.x*.5+.5)*innerWidth)+'px';GLE.style.top=((-GP.y*.5+.5)*innerHeight)+'px';GLE.style.opacity=Math.min(.9,inten).toFixed(3);GLE.style.display='block'}
const OVS=[],OVB={},OVI=[];let OVD=null,fcu1k=0;const CKB=[[-0.658,-0.136,'A/P','ap'],[-0.592,-0.136,'DCT','nav'],[-0.526,-0.136,'ALT▲','aU'],[-0.46,-0.136,'ALT▼','aD'],[-0.658,-0.206,'HDG-','hL'],[-0.592,-0.206,'HDG+','hR'],[-0.526,-0.206,'SPD▲','sU'],[-0.46,-0.206,'SPD▼','sD'],[-1.12,-0.136,'ENG1','e0'],[-1.054,-0.136,'ENG2','e1'],[-0.988,-0.136,'FUEL','fuel'],[-0.922,-0.136,'LIGHT','lt'],[-1.12,-0.206,'MUTE','mt'],[-1.054,-0.206,'VIEW','vw'],[-0.988,-0.206,'DIM','dim'],[0.27,-0.136,'GEAR','gr'],[0.336,-0.136,'FLAP','fl'],[0.402,-0.136,'BRAKE','sb'],[0.27,-0.206,'ABRK','ab'],[0.336,-0.206,'REV','rv'],[0.402,-0.206,'ASST','as'],[0.27,-0.276,'TRM▲','tU'],[0.336,-0.276,'TRM▼','tD'],[-0.856,-0.276,'AUTO','la'],[-0.79,-0.276,'NAV','nl'],[-0.724,-0.276,'BCN','bc'],[-0.658,-0.276,'STRB','st2'],[-0.592,-0.276,'LAND','ln'],[-0.526,-0.276,'TAXI','tx'],[-0.724,-0.136,'LNAV','ln2'],[0.402,-0.276,'WIPER','wp']];
const LT=(k,n)=>()=>{LS.auto=0;LS[k]^=1;toast(n+(LS[k]?' ON':' OFF'))};const CKA={ub1:[()=>{APU.b1^=1;toast('BAT 1 '+(APU.b1?'ON':'OFF'))},()=>APU.b1],ub2:[()=>{APU.b2^=1;toast('BAT 2 '+(APU.b2?'ON':'OFF'))},()=>APU.b2],
uam:[()=>{if(!bat())return toast('BAT 1·2를 먼저 켜세요','w');APU.am^=1;toast('APU MASTER '+(APU.am?'ON':'OFF'))},()=>APU.am],
ust:[()=>{if(!APU.am)return toast('APU MASTER를 먼저 켜세요','w');if(!bat())return toast('BAT를 먼저 켜세요','w');if(st.fuel<=0)return toast('연료 없음','w');if(APU.n>=1)return toast('APU는 이미 가동 중');APU.as=1;toast('APU 시동 중… 약 9초 뒤 AVAIL','g')},()=>APU.as||APU.n>=1],
ubl:[()=>{if(!APU.am)return toast('APU가 꺼져 있어요','w');APU.bl^=1;toast('APU BLEED '+(APU.bl?'ON':'OFF')+(APU.bl&&APU.n<1?' (AVAIL 후 공급)':''))},()=>APU.bl],
ugn:[()=>{APU.ag^=1;toast('APU GEN '+(APU.ag?'ON':'OFF'))},()=>APU.ag],uav:[()=>toast(apuOk()?'APU 가동 중 (AVAIL)':'APU AVAIL 아님'),()=>apuOk()],fh0:[()=>handle(0),()=>!!st.cut[0]],fh1:[()=>handle(1),()=>!!st.cut[1]],ag0:[()=>bottle(0),()=>st.bot[0]<2],ag1:[()=>bottle(1),()=>st.bot[1]<2],la:[()=>{LS.auto^=1;toast('기체등 '+(LS.auto?'자동':'수동'))},()=>LS.auto],nl:[LT('nav','NAV 등'),()=>!LS.auto&&LS.nav],bc:[LT('bcn','BEACON'),()=>!LS.auto&&LS.bcn],st2:[LT('stb','STROBE'),()=>!LS.auto&&LS.stb],ln:[LT('lnd','LANDING'),()=>!LS.auto&&LS.lnd],tx:[LT('txi','TAXI'),()=>!LS.auto&&LS.txi],ab:[()=>{brk();toast('오토브레이크 '+(st.brake?'ON':'OFF'))},()=>st.brake],rv:[()=>rev(),()=>st.rev],as:[()=>asst(),()=>st.assist],tU:[()=>trm(.04)],tD:[()=>trm(-.04)],ap:[()=>apT(),()=>ap.on],nav:[()=>apTo(),()=>0],ln2:[()=>apNavT(),()=>!!ap.nav],wp:[()=>wpCycle(),()=>WPM>0],aU:[()=>apAdj('a',500)],aD:[()=>apAdj('a',-500)],hL:[()=>apAdj('h',-10)],hR:[()=>apAdj('h',10)],sU:[()=>apAdj('s',10)],sD:[()=>apAdj('s',-10)],e0:[()=>engT(0),()=>!st.cut[0]],e1:[()=>engT(1),()=>!st.cut[1]],fuel:[()=>fuelT(),()=>st.fsys],lt:[()=>sky(),()=>tod>0],mt:[()=>muteT(),()=>snd.mute],vw:[()=>{LK.y=0;LK.p=0}],gr:[()=>gear(),()=>st.gt],fl:[()=>flap(),()=>st.flap>0],sb:[()=>spl(),()=>st.spl],dim:[()=>{CKBI=(CKBI+1)%3;CKBR=[1,.6,1.4][CKBI]},()=>CKBR!=1]};
function ckTextures(){
 const mk=(w,h,mip)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXA;if(!mip){t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}return{c,g:c.getContext('2d'),t}};
 const K={pfd:mk(1320,630),eic:mk(1024,680),nd:mk(1024,680),mcp:mk(3072,384),pan:mk(4096,1024,1),ovh:mk(4096,1024,1),shn:mk(128,128),pfd2:mk(1024,488),nd2:mk(1024,680),lcd:mk(256,170),mim:mk(1024,256)};for(const k of['eic','nd','nd2','mcp','pan','ovh'])K[k].g.scale(2,2);K.ovh.g.scale(2,2);
 {const g=K.pan.g,w=2048,h=512,X=x=>(x+1.2)/2.4*w,Y=y=>(.3-y)/.6*h;
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2d343a');gr.addColorStop(1,'#1b2025');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let i=0;i<7000;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,'+rnd(.01,.045)+')':'rgba(0,0,0,'+rnd(.02,.08)+')';g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,3))}for(let i=0;i<500;i++){g.fillStyle='rgba(255,255,255,'+rnd(.008,.03)+')';g.fillRect(0,rnd(0,h),w,1)}
  g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=3;for(const x of[-.72,.74]){g.beginPath();g.moveTo(X(x),0);g.lineTo(X(x),h);g.stroke()}
  const rc=(cx,cy,ww,hh,dim)=>{const x=X(cx-ww/2)-12,y=Y(cy+hh/2)-12,w2=ww/2.4*w+24,h2=hh/.6*h+24;g.save();g.shadowColor='rgba(0,0,0,.85)';g.shadowBlur=26;g.fillStyle='#000';g.fillRect(x,y,w2,h2);g.restore();g.fillStyle=dim?'#0a1017':'#07090b';g.fillRect(x,y,w2,h2);g.strokeStyle='#59636b';g.lineWidth=4;g.strokeRect(x,y,w2,h2);{const bg=g.createLinearGradient(0,y,0,y+h2);bg.addColorStop(0,'rgba(255,255,255,.2)');bg.addColorStop(.12,'rgba(0,0,0,0)');bg.addColorStop(.88,'rgba(0,0,0,0)');bg.addColorStop(1,'rgba(255,255,255,.1)');g.fillStyle=bg;g.fillRect(x,y,w2,h2);g.strokeStyle='rgba(0,0,0,.85)';g.lineWidth=6;g.strokeRect(x+6,y+6,w2-12,h2-12)}
   g.fillStyle='#8a949b';for(const[sx,sy]of[[x+8,y+8],[x+w2-8,y+8],[x+8,y+h2-8],[x+w2-8,y+h2-8]]){g.beginPath();g.arc(sx,sy,3,0,7);g.fill()}};
  rc(-.9,.025,.42,.2);rc(-.5,.025,.3,.2);rc(0,.075,.3,.098);rc(0,-.027,.3,.098);rc(-.26,.025,.1,.2);rc(.5,.025,.3,.2);rc(.9,.025,.42,.2);
  {const sc=(cx,kind)=>{const x=X(cx-.1)+2,y=Y(.125)+2,ww=.2/2.4*w-4,hh=.2/.6*h-4;g.save();g.beginPath();g.rect(x,y,ww,hh);g.clip();
   if(kind==0){const hz=y+hh*.5;let a=g.createLinearGradient(0,y,0,hz);a.addColorStop(0,'#1d5fa8');a.addColorStop(1,'#4a8fd0');g.fillStyle=a;g.fillRect(x,y,ww,hh/2);a=g.createLinearGradient(0,hz,0,y+hh);a.addColorStop(0,'#7a4a24');a.addColorStop(1,'#3a2210');g.fillStyle=a;g.fillRect(x,hz,ww,hh/2);g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(x,hz);g.lineTo(x+ww,hz);g.stroke();g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x,y,ww*.14,hh);g.fillRect(x+ww*.86,y,ww*.14,hh);g.fillStyle='#ffe600';g.fillRect(x+ww*.3,hz-1.5,ww*.16,3);g.fillRect(x+ww*.54,hz-1.5,ww*.16,3)}
   else{g.fillStyle='#04070a';g.fillRect(x,y,ww,hh);g.strokeStyle='#8fb3c6';g.lineWidth=1.5;g.beginPath();g.arc(x+ww/2,y+hh*.85,hh*.7,Math.PI*1.1,Math.PI*1.9);g.stroke();g.strokeStyle='#3ddc84';g.lineWidth=2;g.beginPath();g.moveTo(x+ww/2,y+hh*.85);g.lineTo(x+ww/2,y+hh*.2);g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(x+ww/2,y+hh*.78);g.lineTo(x+ww/2+5,y+hh*.9);g.lineTo(x+ww/2-5,y+hh*.9);g.closePath();g.fill()}
   g.restore();g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x,y,ww,hh*.2)};}
  {const an=(cx,cy,t,c)=>{const x=X(cx)-24,y=Y(cy)-11;g.fillStyle='#050607';g.fillRect(x-2,y-2,52,26);g.save();g.shadowColor=c;g.shadowBlur=8;g.fillStyle=c;g.fillRect(x,y,48,22);g.restore();g.fillStyle='#04120a';g.font='bold 12px sans-serif';g.textAlign='center';g.fillText(t,x+24,y+15)};
   [['LO','#3ddc84'],['MED','#3dc0ff'],['MAX','#ffb020']].forEach((a,i)=>an(-1.1+i*.07,-.262,a[0],a[1]));an(1.0,-.1,'SKID','#3ddc84');an(1.07,-.1,'N/W','#3dc0ff');an(1.0,-.18,'AUTO','#3ddc84');an(1.07,-.18,'BRK','#ffb020')}
  {const gg=(cx,cy,kind)=>{const x=X(cx),y=Y(cy),r=.045/2.4*w;g.save();g.fillStyle='#050607';g.beginPath();g.arc(x,y,r+7,0,7);g.fill();g.strokeStyle='#8a949b';g.lineWidth=4;g.stroke();g.beginPath();g.arc(x,y,r,0,7);g.clip();
   if(kind==0){g.fillStyle='#e8ecee';g.fillRect(x-r,y-r,2*r,2*r);g.strokeStyle='#111';g.lineWidth=2;for(let i=0;i<12;i++){const a=i*Math.PI/6;g.beginPath();g.moveTo(x+Math.cos(a)*(r-9),y+Math.sin(a)*(r-9));g.lineTo(x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2));g.stroke()}g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x+r*.35,y-r*.35);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x-r*.1,y-r*.7);g.stroke();g.strokeStyle='#e8541a';g.beginPath();g.moveTo(x,y);g.lineTo(x+r*.6,y+r*.3);g.stroke()}
   else{g.fillStyle='#2b6cb0';g.fillRect(x-r,y-r,2*r,r);g.fillStyle='#6b4423';g.fillRect(x-r,y,2*r,r);g.fillStyle='#fff';g.fillRect(x-r,y-1,2*r,2);g.fillStyle='#ffd400';g.fillRect(x-r*.6,y-1.5,r*.4,3);g.fillRect(x+r*.2,y-1.5,r*.4,3)}
   g.restore();g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.ellipse(x-r*.3,y-r*.4,r*.5,r*.25,-.5,0,7);g.fill()};gg(-.37,-.2,0);gg(-.28,-.2,1)}
  const labs=['HDG','NAV','APPR','ALT','V/S','FLCH','LNAV','A/THR','TO/GA','LDG','FLAP','BRK'];g.textAlign='center';
  for(const[bx_,by_,bl_]of CKB){const x=X(bx_-.026),y=Y(by_+.023),ww=.052/2.4*w,hh=.046/.6*h;g.fillStyle='#0b0e10';g.fillRect(x,y,ww,hh);g.strokeStyle='#59636b';g.lineWidth=2;g.strokeRect(x,y,ww,hh);g.fillStyle='rgba(255,186,96,.96)';g.font='bold 13px sans-serif';g.fillText(bl_,x+ww/2,y-5)}
  const gx=X(.55),gy=Y(-.06),gw=.2/2.4*w,gh=.215/.6*h;g.fillStyle='#14181b';g.fillRect(gx,gy,gw,gh);g.strokeStyle='#8a949b';g.lineWidth=3;g.strokeRect(gx,gy,gw,gh);
  g.fillStyle='#cfd6da';g.font='bold 20px sans-serif';g.fillText('LDG GEAR',X(.65),gy+24);g.strokeStyle='#59636b';g.lineWidth=2;for(const x of[.6,.65,.7]){g.beginPath();g.arc(X(x),Y(-.1),20,0,7);g.stroke()}
  g.fillStyle='#050607';g.fillRect(X(.65)-8,Y(-.15),16,Y(-.255)-Y(-.15));g.fillStyle='#8a949b';g.font='14px sans-serif';g.fillText('UP',X(.58),Y(-.17));g.fillText('DN',X(.58),Y(-.25));
  {const bx0=X(-.21),by0=Y(-.085),bw=.42/2.4*w,bh=.2/.6*h;g.fillStyle='#0a1017';g.fillRect(bx0,by0,bw,bh);g.strokeStyle='#59636b';g.lineWidth=3;g.strokeRect(bx0,by0,bw,bh);g.fillStyle='#cfd6da';g.font='bold 19px sans-serif';g.textAlign='center';
   [['ENG 1',-.13],['ENG 2',0],['FUEL SYS',.13]].forEach(a=>g.fillText(a[0],X(a[1]),Y(-.115)))}}
 {ovhBase(K.ovh.g,1024,256)}
 K.ovhB=document.createElement('canvas');K.ovhB.width=2048;K.ovhB.height=512;K.ovhB.getContext('2d').drawImage(K.ovh.c,0,0);
 {const g=K.shn.g,gr=g.createLinearGradient(0,0,128,128);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.38,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.9)');gr.addColorStop(.62,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)}
 {const g=K.lcd.g,w=256,h=170;
  for(let x=0;x<w;x+=3){g.fillStyle='rgba(0,0,0,.10)';g.fillRect(x+2,0,1,h)}
  for(let y=0;y<h;y+=3){g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,y+2,w,1)}
  const r=g.createRadialGradient(w/2,h/2,h*.45,w/2,h/2,w*.62);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=r;g.fillRect(0,0,w,h);
  const d=g.createLinearGradient(0,0,w*.5,h*.6);d.addColorStop(0,'rgba(255,255,255,.13)');d.addColorStop(.5,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(0,0,w,h);K.lcd.t.needsUpdate=true}
 {const bl=(src,sw,sh)=>{let cur=src;while(cur.width>sw*2){const c=document.createElement('canvas');c.width=cur.width>>1;c.height=Math.max(sh,cur.height>>1);c.getContext('2d').drawImage(cur,0,0,c.width,c.height);cur=c}
   const c=document.createElement('canvas');c.width=sw;c.height=sh;const g=c.getContext('2d');g.drawImage(cur,0,0,sw,sh);g.globalCompositeOperation='multiply';g.drawImage(c,0,0);g.drawImage(c,0,0);return c};
  K.ovhG=bl(K.ovh.c,256,64);K.panG=bl(K.pan.c,256,64)}
 return K}
function drawEicas(g,w,h){g.fillStyle='#04070a';g.fillRect(0,0,w,h);g.textAlign='center';const hh=h/2;
 for(let i=0;i<2;i++){const cx=70+i*130,cy=92,r=44,n=cl(st.n1[i],0,1),bad=st.cut[i]||!ew(i),col=st.fire[i]>0?'#ff4538':bad?'#ffb020':'#3ddc84',a1=2.356+4.712*n;
  g.lineWidth=8;g.strokeStyle='#27313a';g.beginPath();g.arc(cx,cy,r,2.356,7.068);g.stroke();g.strokeStyle=col;g.beginPath();g.arc(cx,cy,r,2.356,a1);g.stroke();
  g.lineWidth=3;g.strokeStyle='#fff';g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a1)*(r-8),cy+Math.sin(a1)*(r-8));g.stroke();
  g.fillStyle=col;g.font='bold 22px monospace';g.fillText((n*100).toFixed(1),cx,cy+40);g.fillStyle='#9fb3c1';g.font='13px monospace';g.fillText('N1 ENG '+(engO.length>2?(i?'R':'L'):(i+1)),cx,cy-r-8)}
 g.textAlign='left';g.font='bold 16px monospace';
 const row=(x,y,a,b,c)=>{g.fillStyle='#9fb3c1';g.fillText(a,x,y);g.fillStyle=c||'#3ddc84';g.fillText(b,x+80,y)};
 const n0=cl(st.n1[0],0,1),n1=cl(st.n1[1],0,1);
 g.fillStyle='#38e8ff';g.fillText('E/WD',290,20);
 row(290,44,'EGT 1',Math.round(300+n0*520)+'°');row(290,66,'EGT 2',Math.round(300+n1*520)+'°');
 row(290,88,'FF 1',Math.round(n0*2400)+' KG/H');row(290,110,'FF 2',Math.round(n1*2400)+' KG/H');
 row(290,132,'THR',Math.round(st.thr*100)+' %');row(290,154,'OIL P',Math.round(40+n0*30)+' PSI');
 g.strokeStyle='#59636b';g.lineWidth=2;g.beginPath();g.moveTo(8,hh);g.lineTo(w-8,hh);g.stroke();
 const al=$('al').textContent;if(al){g.fillStyle='#ff4538';g.font='bold 17px system-ui';g.textAlign='center';g.fillText(al.slice(0,32),w/2,hh-8);g.textAlign='left'}
 g.font='bold 16px monospace';g.fillStyle='#38e8ff';g.fillText('SD',20,hh+22);
 row(20,hh+50,'FUEL',Math.round(st.fuel)+' KG',st.fuel<1500?'#ffb020':'#3ddc84');row(20,hh+76,'FLAP',String(st.flap));
 row(20,hh+154,'SPD BRK',st.spl?('EXT '+st.spl+'/3'):'RET',st.spl?'#ffb020':'#3ddc84');row(20,hh+102,'TRIM',(st.trim>=0?'+':'')+(st.trim*100).toFixed(0));row(20,hh+128,'BRK',st.brake?'ON':'OFF',st.brake?'#ffb020':'#3ddc84');
 const gc=st.gd>.95?'#3ddc84':st.gd<.05?'#8fa3b0':'#ff4538';
 g.fillStyle='#9fb3c1';g.fillText('GEAR',270,hh+50);g.fillStyle=gc;g.fillText(st.gd>.95?'DOWN':st.gd<.05?'UP':'TRANSIT',350,hh+50);
 [[410,hh+84],[375,hh+110],[445,hh+110]].forEach(a=>{g.fillStyle='#0a1017';g.fillRect(a[0]-14,a[1]-14,28,28);g.strokeStyle=gc;g.lineWidth=2;g.strokeRect(a[0]-14,a[1]-14,28,28);g.fillStyle=gc;g.fillRect(a[0]-8,a[1]-8,16,16)})}
function drawND(g,w,h){const a=att();g.fillStyle='#04070a';g.fillRect(0,0,w,h);const cx=w/2,cy=h*.55,r=128,D=Math.PI/180;
 g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.translate(cx,cy);g.rotate(-a.hd*D);
 g.strokeStyle='#8fb3c6';g.lineWidth=2;g.beginPath();g.arc(0,0,r,0,6.2832);g.stroke();g.fillStyle='#cfe3ee';g.font='bold 18px monospace';g.textAlign='center';
 for(let d=0;d<360;d+=10){g.save();g.rotate(d*D);const big=d%30==0;g.beginPath();g.moveTo(0,-r);g.lineTo(0,-r+(big?16:8));g.stroke();if(big)g.fillText(d==0?'N':d==90?'E':d==180?'S':d==270?'W':String(d/10),0,-r+36);g.restore()}
 g.save();g.strokeStyle='rgba(143,179,198,.5)';g.lineWidth=1.5;g.setLineDash([4,7]);g.beginPath();g.arc(0,0,r/2,0,6.2832);g.stroke();g.restore();
 const b=brgTo();g.save();g.rotate(b.b*D);g.strokeStyle='#ff6bd6';g.lineWidth=3;g.beginPath();g.moveTo(0,-14);g.lineTo(0,-r+4);g.stroke();g.fillStyle='#ff6bd6';g.beginPath();g.moveTo(0,-r-6);g.lineTo(8,-r+8);g.lineTo(-8,-r+8);g.closePath();g.fill();g.restore();
 g.save();g.rotate(ap.hdgT*D);g.strokeStyle='#38bdf8';g.lineWidth=4;g.beginPath();g.moveTo(-14,-r-2);g.lineTo(-14,-r+10);g.moveTo(14,-r-2);g.lineTo(14,-r+10);g.stroke();g.restore();g.restore();
 g.fillStyle='#fff';g.beginPath();g.moveTo(cx,cy-22);g.lineTo(cx+12,cy+14);g.lineTo(cx,cy+7);g.lineTo(cx-12,cy+14);g.closePath();g.fill();
 g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(cx,cy-r-6);g.lineTo(cx,cy-r+16);g.stroke();
 g.fillStyle='#04070a';g.fillRect(cx-34,6,68,28);g.strokeStyle='#8fb3c6';g.strokeRect(cx-34,6,68,28);g.fillStyle='#3ddc84';g.font='bold 22px monospace';g.fillText(String(Math.round(a.hd)).padStart(3,'0')+'°',cx,28);
 g.textAlign='left';g.font='16px monospace';g.fillStyle='#ff6bd6';g.fillText(RW[st.tgt].sn,10,26);g.fillStyle='#cfe3ee';g.fillText((b.d/1000).toFixed(1)+' KM',10,48);g.fillText('GS '+Math.round(st.v.length()*1.944)+' KT',10,70);g.textAlign='right';g.fillStyle='#38bdf8';g.fillText('SEL '+String(Math.round(ap.hdgT)%360).padStart(3,'0')+'°',w-10,26);g.fillStyle=ap.nav?'#ff6bd6':'#cfe3ee';g.fillText(ap.appr?'ILS':ap.nav?'LNAV':'HDG',w-10,48);g.fillStyle='#8fb3c6';g.fillText('RNG 10',w-10,70)}
function drawPFD3(g){g.setTransform(2,0,0,2,0,0);const W=660,H=315,D=Math.PI/180,a=att(),kt=Math.max(0,st.ias*1.944),alt=P.position.y*3.281,vs=st.v.y*196.85,pit=a.pi/D,hd=a.hd,
 agl=(P.position.y-Math.max(0,terrain(P.position.x,P.position.z)))*3.281,ppd=5.4,CX=W/2,CY=128;
 g.fillStyle='#000';g.fillRect(0,0,W,H);
 g.save();g.beginPath();g.rect(0,0,W,262);g.clip();g.translate(CX,CY);g.rotate(-a.bk);g.translate(0,pit*ppd);
 let gr=g.createLinearGradient(0,-600,0,0);gr.addColorStop(0,'#1c4fa8');gr.addColorStop(1,'#4d93e8');g.fillStyle=gr;g.fillRect(-800,-800,1600,800);
 gr=g.createLinearGradient(0,0,0,500);gr.addColorStop(0,'#8a6232');gr.addColorStop(1,'#3b2610');g.fillStyle=gr;g.fillRect(-800,0,1600,800);
 g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(-800,0);g.lineTo(800,0);g.stroke();
 g.fillStyle='#fff';g.font='bold 12px monospace';g.textAlign='center';g.lineWidth=1.5;
 for(let p=-30;p<=30;p+=2.5){if(!p)continue;const y=-p*ppd,big=p%10==0,mid=p%5==0,w=big?70:mid?36:16;if(!big&&!mid&&Math.abs(p)>10)continue;g.beginPath();g.moveTo(-w/2,y);g.lineTo(w/2,y);g.stroke();if(big){g.fillText(Math.abs(p),-w/2-14,y+4);g.fillText(Math.abs(p),w/2+14,y+4)}}
 g.restore();
 g.save();g.translate(CX,CY);g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(0,0,118,-Math.PI/2-60*D,-Math.PI/2+60*D);g.stroke();
 for(const t of[-60,-45,-30,-20,-10,0,10,20,30,45,60]){g.save();g.rotate(t*D);g.beginPath();g.moveTo(0,-118);g.lineTo(0,-118-(t%30==0?14:8));g.stroke();g.restore()}
 g.rotate(-a.bk);g.fillStyle='#ffd400';g.beginPath();g.moveTo(0,-116);g.lineTo(-8,-102);g.lineTo(8,-102);g.closePath();g.fill();g.restore();
 g.strokeStyle='#ffd400';g.lineWidth=5;g.beginPath();g.moveTo(CX-95,CY);g.lineTo(CX-35,CY);g.lineTo(CX-35,CY+12);g.moveTo(CX+95,CY);g.lineTo(CX+35,CY);g.lineTo(CX+35,CY+12);g.stroke();g.fillStyle='#ffd400';g.fillRect(CX-4,CY-4,8,8);
 g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,0,W,22);g.font='bold 14px monospace';g.textAlign='center';g.fillStyle='#3dff90';[[ap.on&&!ap.noAt?'SPEED':'MAN THR',.1],[ap.appr?'G/S':ap.on?(ap.vsOn?'V/S':'ALT'):'',.32],[ap.appr?'LOC':ap.nav?'NAV':ap.on?'HDG':'',.5],[ap.on?'AP'+(ap.appr?'1+2':(ap.ch==3?'1+2':ap.ch==2?'2':'1')):'',.78],[ap.on?'A/THR':'',.93]].forEach(a2=>g.fillText(a2[0],W*a2[1],16));
 // 속도 테이프
 g.fillStyle='rgba(22,28,36,.93)';g.fillRect(0,26,92,204);g.save();g.beginPath();g.rect(0,26,92,204);g.clip();g.font='bold 15px monospace';g.textAlign='right';g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=2;
 const sy=v=>128-(v-kt)*2.6;for(let v=Math.max(0,Math.floor((kt-50)/10)*10);v<=kt+50;v+=10){const y=sy(v);g.beginPath();g.moveTo(92,y);g.lineTo(80,y);g.stroke();if(v%20==0)g.fillText(v,70,y+5)}
 {const y=cl(sy(ap.spdT*1.944),32,224);g.fillStyle='#ff4fd8';g.beginPath();g.moveTo(92,y);g.lineTo(76,y-8);g.lineTo(76,y+8);g.closePath();g.fill()}g.restore();
 g.fillStyle='#000';g.fillRect(0,114,74,28);g.strokeStyle='#ffd400';g.lineWidth=2;g.strokeRect(0,114,74,28);g.fillStyle='#fff';g.font='bold 20px monospace';g.textAlign='right';g.fillText(Math.round(kt),66,136);
 // 고도 테이프
 g.fillStyle='rgba(22,28,36,.93)';g.fillRect(568,26,92,204);g.save();g.beginPath();g.rect(568,26,92,204);g.clip();g.font='bold 14px monospace';g.textAlign='left';g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=2;
 const ay=v=>128-(v-alt)*.34;for(let v=Math.floor((alt-380)/20)*20;v<=alt+380;v+=20){const y=ay(v);g.beginPath();g.moveTo(568,y);g.lineTo(v%100==0?582:575,y);g.stroke();if(v%100==0&&v>=0)g.fillText(v,586,y+5)}
 {const y=cl(ay(ap.altT*3.281),32,224);g.fillStyle='#38e8ff';g.beginPath();g.moveTo(568,y);g.lineTo(584,y-8);g.lineTo(584,y+8);g.closePath();g.fill()}g.restore();
 g.fillStyle='#000';g.fillRect(586,114,74,28);g.strokeStyle='#ffd400';g.lineWidth=2;g.strokeRect(586,114,74,28);g.fillStyle='#fff';g.font='bold 19px monospace';g.textAlign='right';g.fillText(Math.max(0,Math.round(alt/20)*20),654,135);
 g.font='bold 15px monospace';g.fillStyle='#3dff90';g.textAlign='center';g.fillText('V/S '+(vs>=0?'+':'')+Math.round(vs/50)*50,614,248);
 if(agl<2500){g.fillStyle='#ffb020';g.font='bold 20px monospace';g.fillText(Math.max(0,Math.round(agl/10)*10),CX,236);g.font='bold 11px monospace';g.fillText('RA',CX,222)}
 // 방위 테이프
 g.fillStyle='#14181d';g.fillRect(0,262,W,53);g.save();g.beginPath();g.rect(92,262,W-184,53);g.clip();g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=2;g.font='bold 14px monospace';g.textAlign='center';
 for(let d=Math.floor((hd-34)/5)*5;d<=hd+34;d+=5){const x=CX+(d-hd)*7.2,h2=((Math.round(d)%360)+360)%360;g.beginPath();g.moveTo(x,262);g.lineTo(x,d%10==0?276:270);g.stroke();if(d%10==0)g.fillText(String(h2/10).padStart(2,'0'),x,296)}
 {const df=((ap.hdgT-hd+540)%360)-180,x=CX+cl(df,-33,33)*7.2;g.fillStyle='#38e8ff';g.beginPath();g.moveTo(x,262);g.lineTo(x-8,276);g.lineTo(x+8,276);g.closePath();g.fill()}g.restore();
 g.fillStyle='#ffd400';g.beginPath();g.moveTo(CX,262);g.lineTo(CX-8,274);g.lineTo(CX+8,274);g.closePath();g.fill();g.fillStyle='#fff';g.font='bold 15px monospace';g.textAlign='center';g.fillText(String(Math.round(hd)%360).padStart(3,'0')+'°',CX,311)}

/* ===== 오버헤드 패널 (빽빽한 에어버스식 + 동작 연결) ===== */
function ovhBase(g,w,h){OVI.length=0;
 const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2d353c');gr.addColorStop(1,'#1d2328');g.fillStyle=gr;g.fillRect(0,0,w,h);
 for(let i=0;i<5000;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.03)':'rgba(0,0,0,.07)';g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,3))}
 const SEC=[
  ['ADIRS',10,26,3,['ADR 1','ADR 2','ADR 3','IR 1','IR 2','IR 3']],
  ['FLT CTL',140,26,3,['ELAC 1','SEC 1','FAC 1','ELAC 2','SEC 2','FAC 2']],
  ['FUEL',270,26,4,['L TK1','L TK2','CTR 1','CTR 2','R TK1','R TK2','X FEED','FUEL SYS@fuel']],
  ['ELEC',440,26,4,['BAT 1@ub1','BAT 2@ub2','-EXT PWR','-APU GEN@ugn','GEN 1','GEN 2','BUS TIE','GALLEY']],
  ['HYD',610,26,3,['ENG1 PUMP','ELEC PUMP','ENG2 PUMP','PTU','-RAT MAN','Y ELEC']],
  ['ANTI ICE',740,26,3,['-WING','-ENG 1','-ENG 2','PROBE WIN','ICE DET','-TAIL']],
  ['CALLS',874,26,3,['MECH','ALL','CAPT','FWD','AFT','EMER']],
  ['APU',10,146,2,['-APU MASTER@uam','-APU START@ust','-APU BLEED@ubl','APU AVAIL@uav']],
  ['FIRE',100,146,3,['!ENG1 FIRE@fh0','!APU FIRE','!ENG2 FIRE@fh1','AGENT 1@ag0','AGENT 2@ag1','TEST']],
  ['ENG',230,146,3,['ENG 1@e0','ENG 2@e1','IGN A/B','MAN START 1','MAN START 2','FADEC GND']],
  ['AIR COND',360,146,4,['PACK 1','PACK 2','HOT AIR','-RAM AIR','BLEED 1','BLEED 2','-APU BLEED@ubl','X BLEED']],
  ['SIGNS',530,146,2,['SEAT BELTS','NO SMOKING','EMER EXIT','-CABIN CREW']],
  ['EXT LT',620,146,4,['STROBE@st2','BEACON@bc','-WING','NAV&LOGO@nl','-RWY TURN','LAND L@ln','LAND R@ln','NOSE@tx']],
  ['INT LT',790,146,2,['DOME@lt','PANEL LT@dim','ANN LT@mt','-STBY COMP']],
  ['CAB PRESS',882,146,3,['MODE SEL','-DITCHING','LDG ELEV','MAN V/S UP','MAN V/S DN','CAB FANS']]
 ],lab='#ecd9ad';
 g.textAlign='center';
 for(const[title,x0,y0,cols,list]of SEC){
  const rows=Math.ceil(list.length/cols),pw=cols*40-4;
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x0-5,y0-16,pw+10,rows*42+18);g.strokeStyle='rgba(236,217,173,.55)';g.lineWidth=1.2;g.strokeRect(x0-5,y0-16,pw+10,rows*42+18);
  g.fillStyle=lab;g.font='bold 8px sans-serif';g.fillText(title,x0+pw/2,y0-6);
  g.strokeStyle='rgba(236,217,173,.4)';g.beginPath();g.moveTo(x0-2,y0-3);g.lineTo(x0+pw+2,y0-3);g.stroke();
  list.forEach((raw,i)=>{
   let t=raw,fire=0,def=1;if(t[0]=='!'){fire=1;t=t.slice(1)}if(t[0]=='-'){def=0;t=t.slice(1)}
   const[label,k]=t.split('@'),cx=x0+(i%cols)*40,cy=y0+Math.floor(i/cols)*42,id=title+':'+label;
   g.fillStyle=fire?'#2a0c0a':'#0b0e10';g.fillRect(cx,cy,36,34);g.strokeStyle=fire?'#c0301f':'#56616a';g.lineWidth=1.4;g.strokeRect(cx+.5,cy+.5,35,34);
   g.fillStyle='#161c20';g.fillRect(cx+4,cy+2,28,6);g.fillRect(cx+4,cy+26,28,6);
   g.fillStyle=fire?'#ff9a8a':lab;g.font='bold 6.5px sans-serif';
   const ws=label.split(' ');const fit=(t,x,y)=>{let f=6.5;g.font='bold '+f+'px sans-serif';while(g.measureText(t).width>33&&f>4){f-=.5;g.font='bold '+f+'px sans-serif'}g.fillText(t,x,y)};if(ws.length>1){fit(ws.slice(0,-1).join(' '),cx+18,cy+15);fit(ws[ws.length-1],cx+18,cy+22)}else fit(label,cx+18,cy+19);
   ovStatic(g,ovType(id,label,fire),cx,cy,label,lab);OVB[id]={on:def};
   const it={id,x:cx,y:cy,w:36,h:34,label,k,fire,ty:ovType(id,label,fire)};
   it.fn=k?CKA[k][0]:()=>{if(fire){toast(label+' — 화재 시 핸들 1/2 → 소화제 3/4 (키보드)','w');return}const b=OVB[id];b.on^=1;toast(label+(b.on?' ON':' OFF'))};
   OVI.push(it)})}
}
function ovType(id,label,fire){const sec=id.split(':')[0];if(fire||/^AGENT/.test(label))return 'g';if(/^(DOME|PANEL LT|ANN LT|MODE SEL|LDG ELEV|CAB FANS)$/.test(label))return 'k';if(sec=='EXT LT'||sec=='SIGNS'||/^(ENG 1|ENG 2|FUEL SYS|IGN A\/B)$/.test(label))return 't';return 'p'}
function ovStatic(g,ty,cx,cy,label,lab){if(ty=='p'||ty=='g')return;g.fillStyle='#0b0e10';g.fillRect(cx,cy,36,34);g.strokeStyle='#56616a';g.lineWidth=1.4;g.strokeRect(cx+.5,cy+.5,35,34);
 const fit=(t,x,y)=>{let f=6.5;g.font='bold '+f+'px sans-serif';while(g.measureText(t).width>33&&f>4){f-=.5;g.font='bold '+f+'px sans-serif'}g.fillStyle=lab;g.textAlign='center';g.fillText(t,x,y)};
 if(ty=='t'){fit(label,cx+18,cy+9);g.fillStyle='#1b2024';g.beginPath();g.arc(cx+18,cy+22,7,0,7);g.fill();g.strokeStyle='#5d676e';g.lineWidth=1.5;g.stroke()}
 else{fit(label,cx+18,cy+31);g.fillStyle='#15191c';g.beginPath();g.arc(cx+18,cy+15,10.5,0,7);g.fill();g.strokeStyle='#7a858c';g.lineWidth=1.5;g.stroke();g.strokeStyle='#cfd6da';g.lineWidth=1;for(let i=-2;i<=2;i++){const a=i*.62;g.beginPath();g.moveTo(cx+18+Math.sin(a)*12.5,cy+15-Math.cos(a)*12.5);g.lineTo(cx+18+Math.sin(a)*14.5,cy+15-Math.cos(a)*14.5);g.stroke()}}}
function ovDyn(g,it,on,fr,bl){const x=it.x,y=it.y,ty=it.ty;if(ty=='p')return;g.save();
 if(ty=='t'){const cx=x+18,ty2=on?y+8:y+31;g.lineCap='round';g.strokeStyle='#d9e0e5';g.lineWidth=4.5;g.beginPath();g.moveTo(cx,y+22);g.lineTo(cx,ty2);g.stroke();g.fillStyle=on?'#3dc0ff':'#8a949b';g.beginPath();g.arc(cx,ty2,3,0,7);g.fill()}
 else if(ty=='k'){const a=on?.9:-.9;g.lineCap='round';g.strokeStyle=on?'#3dc0ff':'#e8edf0';g.lineWidth=2.6;g.beginPath();g.moveTo(x+18,y+15);g.lineTo(x+18+Math.sin(a)*8,y+15-Math.cos(a)*8);g.stroke()}
 else if(!on){g.beginPath();g.rect(x+2,y+2,it.w-4,it.h-4);g.clip();g.fillStyle='rgba(205,45,32,.62)';g.fillRect(x+2,y+2,it.w-4,it.h-4);g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=1;for(let i=-30;i<40;i+=8){g.beginPath();g.moveTo(x+2+i,y+it.h-2);g.lineTo(x+32+i,y+2);g.stroke()}g.strokeStyle='rgba(255,210,200,.75)';g.strokeRect(x+2.5,y+2.5,it.w-5,it.h-5)}
 else{g.fillStyle='rgba(205,45,32,.9)';g.fillRect(x+2,y-3,it.w-4,4)}
 g.restore()}
function ovFault(it){const L=it.label;if(/FIRE/.test(L)){const i=/1/.test(L)?0:/2/.test(L)?1:-1;return i>=0&&st.fire[i]>0}
 if(/ENG ?1|GEN 1/.test(L))return !!st.cut[0];if(/ENG ?2|GEN 2/.test(L))return !!st.cut[1];
 if(/TK|FUEL/.test(L))return !!st.fsys&&st.fuel<500;return false}
function ovhDyn(force){const D=OVD;if(!D||!st||!st.cut||!st.fire)return;const bl=performance.now()%800<400,S=[];let sig=PWR.ok?'p':'n';
 for(const it of OVI){const on=it.k?!!CKA[it.k][1]():!!OVB[it.id].on,f=ovFault(it),fr=it.fire&&f;S.push([it,on,f,fr]);sig+=(on?1:0)+''+(f?1:0)+(fr&&bl?1:0)}
 if(!force&&sig===D.sig)return;D.sig=sig;const g=D.g;g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,1024,256);
 for(const[it,on,f,fr]of S){const x=it.x,y=it.y;
  if(fr&&bl){g.save();g.shadowColor='#ff3b2a';g.shadowBlur=10;g.fillStyle='#ff3b2a';g.fillRect(x+3,y+3,it.w-6,it.h-6);g.restore()}
  if(f&&PWR.ok){g.save();g.shadowColor='#ffb020';g.shadowBlur=8;g.fillStyle='#ffb020';g.fillRect(x+5,y+3,it.w-10,5);g.restore()}
  if(it.ty=='p'||it.ty=='g'){g.save();if(!PWR.ok){g.fillStyle='#262b30'}else if(on){g.shadowColor='#3dc0ff';g.shadowBlur=6;g.fillStyle='rgba(70,185,255,.85)'}else{g.shadowColor='#fff';g.shadowBlur=6;g.fillStyle='#f4f4f4'}g.fillRect(x+5,y+it.h-8,it.w-10,5);g.restore()}ovDyn(g,it,on,fr,bl)}
 D.t.needsUpdate=true}
/* ===== FCU (오토파일럿 제어 모듈) ===== */
function fcuAP(n){if(st.dead||st.ej)return;if(!ap.on){apT();if(ap.on)ap.ch=n;return}if(ap.appr)return toast('APPR 중 AP 전환 불가','w');ap.ch=(ap.ch||1)^n;if(!ap.ch)apT();else toast('AP '+(ap.ch==3?'1+2':ap.ch==1?'1':'2')+' 연결','g')}
function fcuAthr(){ap.noAt^=1;toast('A/THR '+(ap.noAt?'OFF — 스로틀 수동':'ON'),ap.noAt?'w':'g')}
function fcuExp(){if(!ap.on)return toast('AP를 먼저 켜세요','w');ap.exp^=1;toast('EXPED '+(ap.exp?'ON':'OFF'),ap.exp?'g':'')}
function fcuPush(k){if(ap.appr)return toast('APPR 중에는 변경 불가','w');
 if(k=='s'){ap.spdT=Math.max(60/1.944,st.ias);toast('SPD 현재 속도 유지')}else if(k=='h'){ap.nav=0;ap.hdgT=Math.round(att().hd)%360;toast('HDG 현재 방향 유지')}
 else if(k=='a'){ap.altT=P.position.y;ap.vsOn=0;toast('ALT 현재 고도 고정')}else{ap.vsOn=1;ap.vsSel=0;toast('V/S 0')}}
function drawMCP(g){const W=1024,H=128;g.clearRect(0,0,W,H);
 g.fillStyle='#171b1e';g.fillRect(0,0,W,H);g.strokeStyle='#050607';g.lineWidth=4;g.strokeRect(2,2,W-4,H-4);
 const am='#ffae3a',tx='#e7dcc2',on=ap&&ap.on,spd=Math.round(ap.spdT*1.944),hdg=String(Math.round(ap.hdgT)%360).padStart(3,'0'),alt=Math.round(ap.altT*3.281/100)*100;
 const win=(x,lbl,sub,val,ghost,size)=>{g.fillStyle=tx;g.font='bold 15px sans-serif';g.textAlign='left';g.fillText(lbl,x,30);g.fillStyle='#8f9aa1';g.font='bold 10px sans-serif';g.fillText(sub,x+g.measureText(lbl).width+8,30);
  g.fillStyle='#020302';g.fillRect(x,38,136,60);g.strokeStyle='#000';g.lineWidth=3;g.strokeRect(x,38,136,60);g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=1;g.strokeRect(x-2,36,140,64);
  g.textAlign='right';g.font='bold '+size+'px monospace';g.fillStyle='rgba(255,150,30,.08)';g.fillText(ghost,x+128,86);
  g.save();g.shadowColor='#ff9a1f';g.shadowBlur=14;g.fillStyle=am;g.fillText(val,x+128,86);g.restore()};
 win(14,'SPD','MACH',String(spd),'888',46);
 win(214,'HDG','TRK  LAT',hdg,'888',46);
 win(414,'ALT','LVL/CH',String(alt),'88888',38);
 const vs=ap.vsOn?(ap.vsSel>=0?'+':'-')+String(Math.abs(Math.round(ap.vsSel*196.85/100)*100)).padStart(4,'0'):'-----';
 win(614,'V/S','FPA',vs,'-8888',38);
 g.textAlign='center';g.font='bold 10px sans-serif';g.fillStyle=fcu1k?'#8f9aa1':am;g.fillText('100',470,116);g.fillStyle=fcu1k?am:'#8f9aa1';g.fillText('1000',500,116);
 g.fillStyle='#8f9aa1';g.fillText('PUSH LEVEL',682,116);g.fillText('PUSH HOLD',82,116);g.fillText('PUSH HOLD',282,116);
 // 노브
 for(const kx of[178,378,578,778]){g.save();g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.arc(kx,64,31,0,7);g.fill();g.strokeStyle='#59636b';g.lineWidth=2;g.stroke();g.restore()}
 // 버튼
 const lit=[ap.on&&ap.nav,ap.on&&(ap.appr?3:(ap.ch||1))&1,ap.on&&(ap.appr?3:(ap.ch||1))&2,ap.on&&!ap.noAt,ap.on&&ap.exp,ap.appr];
 ['LNAV','AP1','AP2','A/THR','EXPED','APPR'].forEach((t,i)=>{const x=818+(i%3)*66,y=12+Math.floor(i/3)*58;
  g.fillStyle='#262c30';g.fillRect(x,y,58,50);g.strokeStyle='#050607';g.lineWidth=2.5;g.strokeRect(x+1,y+1,56,48);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(x+2,y+2,54,3);
  g.fillStyle=tx;g.font='bold 13px sans-serif';g.textAlign='center';g.fillText(t,x+29,y+24);
  g.fillStyle='#0b0e0f';g.fillRect(x+9,y+34,40,7);if(lit[i]){g.save();g.shadowColor='#35f08a';g.shadowBlur=12;g.fillStyle='#35f08a';g.fillRect(x+9,y+34,40,7);g.restore()}});
}
const MC={pg:'F-PLN',sp:'',msg:'',mt:0},MCKS=['1','2','3','4','5','6','7','8','9','.','0','+/-'].concat('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),['/','SP','DEL','CLR']);
function mcMsg(m){MC.msg=m;MC.mt=performance.now()+2500;drawMCDU()}
function mcKey(t,fn){if(!PWR.ok)return;
 if(fn){MC.pg=t;MC.msg='';drawMCDU();return}
 if(t=='CLR'){if(MC.sp)MC.sp=MC.sp.slice(0,-1);else MC.msg=''}
 else if(t=='DEL')MC.sp='';
 else if(t=='SP'){if(MC.sp.length<14)MC.sp+=' '}
 else if(t=='+/-')MC.sp=MC.sp[0]=='-'?MC.sp.slice(1):'-'+MC.sp;
 else if(MC.sp.length<14)MC.sp+=t;
 drawMCDU()}
function mcLsk(side,k){if(!PWR.ok)return;const r=mcRows()[k];if(!r)return;const f=side?r.rf:r.lf;if(f){f();drawMCDU()}}
function mcDest(i){if(i==(st.dep|0))return mcMsg('SAME AS DEPARTURE');st.tgt=i;MC.sp='';mcMsg('DEST '+RW[i].sn+' SET')}
function mcRows(){const b=brgTo(),f=n=>Math.round(n),kt=st.ias*1.944,alt=P.position.y*3.281,gs=Math.max(1,st.v.length()),eta=Math.min(5999,b.d/gs),pd=v=>String(v).padStart(2,'0'),
 G='#2cff7a',W='#fff',M='#ff6bd6',C='#3dc0ff',A='#ffb020',row=(l,lc,lf,r,rc,rf)=>({l,lc,lf,r,rc,rf}),mn=()=>MC.pg='MENU',pg=n=>()=>MC.pg=n,tg=RW[st.tgt]?RW[st.tgt].sn:'----',dp=RW[st.dep|0]?RW[st.dep|0].sn:'----',onf=v=>v?'ON':'OFF';
 switch(MC.pg){
 case 'F-PLN':return{t:'ACTIVE / F-PLN',r:[row('FROM '+dp,G),row('TO   '+tg,M,()=>{const q=MC.sp.trim().toUpperCase(),i=RW.findIndex(a=>a.sn==q);if(!q)return mcMsg('TYPE AIRPORT + PRESS LSK');if(i<0)return mcMsg('NOT IN DATABASE');mcDest(i)}),row('DIST '+(b.d/1000).toFixed(1)+'KM',C,null,'ETA '+pd(Math.floor(eta/60))+':'+pd(Math.floor(eta%60)),C),row('SPD '+f(kt)+'KT',G,null,'ALT '+f(alt)+'FT',G),row('<DIR TO',W,pg('DIR')),row('<MENU',G,mn)]};
 case 'DIR':case 'AIRPT':return{t:MC.pg=='DIR'?'DIRECT TO':'AIRPORTS',r:RW.slice(0,5).map((a,i)=>row('<'+a.sn+(i==st.tgt?' *':''),i==st.tgt?M:G,()=>mcDest(i),f(Math.hypot(P.position.x-a.x,P.position.z-a.z)/1000)+'KM',C)).concat([row('<MENU',G,mn)]).slice(0,6)};
 case 'PROG':return{t:'PROGRESS',r:[row('TO '+tg,M),row('DIST '+(b.d/1000).toFixed(1)+'KM',C),row('IAS '+f(kt)+'KT',G,null,'ALT '+f(alt)+'FT',G),row('V/S '+f(st.v.y*196.85)+'FPM',G),row('FUEL '+f(st.fuel)+'KG',A),row('<MENU',G,mn)]};
 case 'PERF':return{t:'PERF',r:[row('VR '+(typeof VR!='undefined'?f(VR*1.944)+'KT':'---'),G),row('<FLAP '+st.flap,W,()=>flap()),row('<GEAR '+(st.gt?'DOWN':'UP'),W,()=>gear(),'SPD BRK>',A,()=>spl()),row('TRIM '+(st.trim>=0?'+':'')+f(st.trim*100),C,null,'RESET>',A,()=>{st.trim=0}),row('',W),row('<MENU',G,mn)]};
 case 'INIT':return{t:'INIT',r:[row('<A/P '+onf(ap.on),G,()=>apT()),row('<A/THR',G,()=>fcuAthr()),row('<NAV',G,()=>apNavT()),row('<APPR ILS',G,()=>appr()),row('',W),row('<MENU',G,mn)]};
 case 'DATA':return{t:'DATA',r:[row('N1 ENG'+(engO.length>2?' L ':'1 ')+f(st.n1[0]*100)+'%',G),row('N1 ENG'+(engO.length>2?' R ':'2 ')+f(st.n1[1]*100)+'%',G),row('FUEL '+f(st.fuel)+'KG',A),row('PAX '+(st.pax|0),C),row('THR '+f(st.thr*100)+'%',G),row('<MENU',G,mn)]};
 case 'RAD':return{t:'RADIO NAV',r:[row('ILS '+tg,M),row('FREQ 110.30',C),row('<APPR ARM',G,()=>appr()),row('',W),row('',W),row('<MENU',G,mn)]};
 case 'FUEL':return{t:'FUEL',r:[row('FOB '+f(st.fuel)+'KG',G),row(f(st.fuel/FMAX*100)+'% FULL',C),row('<SYSTEM '+onf(st.fsys),A,()=>fuelT()),row('',W),row('',W),row('<MENU',G,mn)]};
 case 'SEC':return{t:'ENGINES',r:[row('<ENG 1 '+(st.cut[0]?'OFF':'RUN'),st.cut[0]?A:G,()=>engT(0)),row('<ENG 2 '+(st.cut[1]?'OFF':'RUN'),st.cut[1]?A:G,()=>engT(1)),row('',W),row('',W),row('',W),row('<MENU',G,mn)]};
 case 'ATC':return{t:'ATC / SYS',r:[row('<MUTE ALARM',A,()=>muteT()),row('<DAY/NIGHT',W,()=>sky()),row('<PUSHBACK',C,()=>pbReq()),row('<EMER EXIT x2',A,()=>ejectBtn()),row('<SLOW MOTION',W,()=>slowT()),row('<MENU',G,mn)]};
 default:return{t:'MCDU MENU',r:[row('<F-PLN',G,pg('F-PLN'),'AIRPT>',G,pg('AIRPT')),row('<PROG',G,pg('PROG'),'RAD>',G,pg('RAD')),row('<PERF',G,pg('PERF'),'SEC>',G,pg('SEC')),row('<INIT',G,pg('INIT'),'ATC>',G,pg('ATC')),row('<DATA',G,pg('DATA'),'DIR>',G,pg('DIR')),row('<FUEL',G,pg('FUEL'))]}}}
function drawMCDU(){const m=MCDR;if(!m||typeof RW=='undefined'||!st||!st.v)return;const g=m.g,pg=mcRows(),now=performance.now();if(MC.msg&&now>MC.mt)MC.msg='';
 g.fillStyle='#14181b';g.fillRect(0,0,256,192);g.fillStyle='#020503';g.fillRect(18,14,220,166);g.strokeStyle='#000';g.lineWidth=4;g.strokeRect(18,14,220,166);
 g.strokeStyle='#4a545b';g.lineWidth=3;g.beginPath();g.moveTo(2,192);g.lineTo(2,2);g.lineTo(254,2);g.lineTo(254,192);g.stroke();
 g.font='bold 12px monospace';g.textAlign='center';g.fillStyle='#fff';g.fillText(pg.t,128,27);
 for(let k=0;k<6;k++){const r=pg.r[k];g.fillStyle='#59636b';g.fillRect(4,32+k*24,10,12);g.fillRect(242,32+k*24,10,12);if(!r)continue;const y=42+k*24;
  if(r.l){g.textAlign='left';g.fillStyle=r.lf?r.lc:r.lc;g.fillText(r.l,24,y)}if(r.r){g.textAlign='right';g.fillStyle=r.rc;g.fillText(r.r,232,y)}}
 g.textAlign='left';if(MC.msg){g.fillStyle='#ffb020';g.fillText(MC.msg,24,176)}else{g.fillStyle='#fff';g.fillText(MC.sp?MC.sp+(now%900<450?'_':' '):'[         ]',24,176)}
 m.t.needsUpdate=true}
function mcduHot(c,add){const W=.15/256,H=.2578/440,X=px=>(px-128)*W,Y=py=>(220-py)*H;
 c.MC.forEach(pl=>{const gm=pl.parent,ad=(px,py,w,h,l,fn)=>{const o=add(gm,X(px),Y(py),.004,w,h,l,fn);o.geometry.dispose();o.geometry=new THREE.PlaneGeometry(w*W,h*H);o.position.set(X(px),Y(py),.004)};
  ['DIR','PROG','PERF','INIT','DATA','F-PLN','RAD','FUEL','SEC','ATC','MENU','AIRPT'].forEach((t,i)=>ad(14+(i%4)*58+26,192+Math.floor(i/4)*24+9.5,52,19,'MCDU '+t,()=>mcKey(t,1)));
  MCKS.forEach((t,i)=>ad(13+(i%6)*40+17.5,270+Math.floor(i/6)*23+9,35,18,'MCDU 키 '+t,()=>mcKey(t)));
  for(let k=0;k<6;k++){ad(9,38+k*24,20,22,'MCDU 좌측 LSK '+(k+1),()=>mcLsk(0,k));ad(247,38+k*24,20,22,'MCDU 우측 LSK '+(k+1),()=>mcLsk(1,k))}})}
function drawMimic(){return;if(!CKT||!st||!st.cut||!st.wing)return;const g=CKT.mim.g,e0=!st.cut[0]&&ew(0),e1=!st.cut[1]&&ew(1),fs=!!st.fsys,on='#2cff7a',off='#e8a31a';g.clearRect(0,0,1024,256);
 const ln=(x1,x2,y,c)=>{g.strokeStyle=c;g.fillStyle=c;g.lineWidth=3;g.shadowColor=c;g.shadowBlur=6;g.beginPath();g.moveTo(x1,y);g.lineTo(x2,y);g.stroke();g.shadowBlur=0};
 ln(40,984,11,fs?on:off);ln(40,510,245,e0?on:off);ln(514,984,245,e1?on:off);
 for(let k=0;k<10;k++){const x=18+k*100+44;g.fillStyle=fs?on:off;g.beginPath();g.arc(x,11,4,0,7);g.fill();g.fillStyle=(k<5?e0:e1)?on:off;g.beginPath();g.arc(x,245,4,0,7);g.fill()}
 CKT.mim.t.needsUpdate=true}
const RBG={};function rbox(w,h,d){const r=Math.min(.012,w*.3,h*.3,d*.3),k=[w,h,d].map(v=>v.toFixed(3)).join();if(RBG[k])return RBG[k];
 const sh=new THREE.Shape(),a=w/2-r,b=h/2-r;sh.moveTo(-a,-b);sh.lineTo(a,-b);sh.lineTo(a,b);sh.lineTo(-a,b);sh.closePath();
 const dp=Math.max(.0001,d-2*r),g=new THREE.ExtrudeGeometry(sh,{depth:dp,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2,curveSegments:1});g.translate(0,0,-dp/2);return RBG[k]=g}
let CKS=null;
function ckShellTex(){if(CKS)return CKS;
 const mk=(w,h,fn,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXA;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);return t};
 const noise=(g,w,h,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,'+rnd(.01,a)+')':'rgba(0,0,0,'+rnd(.02,a*1.6)+')';g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,3))}};
 CKS={
  wall:mk(256,256,(g,w,h)=>{g.fillStyle='#4a4f54';g.fillRect(0,0,w,h);noise(g,w,h,2500,.05);g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=3;g.strokeRect(0,0,w,h);g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke();g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=2;g.strokeRect(5,5,w-10,h-10);g.fillStyle='rgba(0,0,0,.5)';for(const[x,y]of[[12,12],[w-12,12],[12,h-12],[w-12,h-12]]){g.beginPath();g.arc(x,y,3,0,7);g.fill()}},2,2),
  ceil:mk(256,256,(g,w,h)=>{g.fillStyle='#5a6066';g.fillRect(0,0,w,h);noise(g,w,h,1800,.04);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.strokeRect(0,0,w,h)},3,4),
  carpet:mk(128,128,(g,w,h)=>{g.fillStyle='#2a2e34';g.fillRect(0,0,w,h);noise(g,w,h,3000,.14)},4,6),
  fabric:mk(128,128,(g,w,h)=>{g.fillStyle='#2c3646';g.fillRect(0,0,w,h);noise(g,w,h,1500,.08);g.strokeStyle='rgba(255,255,255,.1)';g.lineWidth=2;for(let x=8;x<w;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}},2,2),
  cb:mk(512,460,(g,w,h)=>{g.fillStyle='#0b0d0f';g.fillRect(0,0,w,h);g.fillStyle='#d6dde2';g.font='bold 18px sans-serif';g.textAlign='center';g.fillText('CIRCUIT BREAKERS',w/2,22);g.font='bold 11px sans-serif';
   for(let r=0;r<12;r++){g.fillStyle='#8a949b';g.textAlign='left';g.fillText('ABCDEFGHJKLM'[r],6,52+r*32);for(let c=0;c<19;c++){const x=34+c*24,y=46+r*32,q=Math.random();g.fillStyle='#1b2024';g.fillRect(x-8,y-12,16,26);g.fillStyle=q<.55?'#e6e9ea':q<.8?'#15181a':'#d6b800';g.beginPath();g.arc(x,y,6,0,7);g.fill();g.strokeStyle='#59636b';g.lineWidth=1;g.stroke();if(r%3==2){g.fillStyle='#8a949b';g.fillRect(x-9,y+16,18,1)}}}},1,1),
  shield:mk(256,256,(g,w,h)=>{g.fillStyle='#121417';g.fillRect(0,0,w,h);noise(g,w,h,5000,.07);g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=2;for(let x=0;x<w;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}},6,2),
  rmp:mk(256,96,(g,w,h)=>{g.fillStyle='#14181b';g.fillRect(0,0,w,h);for(let i=0;i<2;i++){const x=8+i*124;g.fillStyle='#07090a';g.fillRect(x,8,116,80);g.strokeStyle='#59636b';g.lineWidth=2;g.strokeRect(x,8,116,80);g.fillStyle='#02060a';g.fillRect(x+8,14,100,26);g.save();g.shadowColor='#ff9a1f';g.shadowBlur=8;g.fillStyle='#ffb347';g.font='bold 20px monospace';g.textAlign='center';g.fillText(i?'121.500':'118.700',x+58,34);g.restore();g.fillStyle='#d6dde2';g.font='bold 10px sans-serif';g.fillText(i?'VHF 2':'VHF 1',x+58,54);for(let b=0;b<5;b++){g.fillStyle='#2b3238';g.fillRect(x+8+b*21,62,18,18);g.strokeStyle='#000';g.strokeRect(x+8+b*21,62,18,18)}}},1,1)
 };return CKS}
function buildCockpit(){
 if(!CKT)CKT=ckTextures();const KT=CKT;
 const G=new THREE.Group();G.position.set(0,2.5,-13.6);G.visible=false;P.add(G);
 const M=(c,r,m)=>new THREE.MeshStandardMaterial({color:c,roughness:r==null?.85:r,metalness:m||0,emissive:0x07090b}),
  dk=M(0x1d2226),dk2=M(0x2a3138),mtl=M(0x8a929a,.18,.85),blk=M(0x08090b,.7),sea=M(0x353a40,.95),rd=M(0xb8261a,.3,.1),dkg=M(0x20262b,.28,.15);
 const bx=(w,h,d,m,x,y,z,p)=>{const o=mesh(m.map||Math.max(w,h,d)>.7?new THREE.BoxGeometry(w,h,d):rbox(w,h,d),m,x,y,z);(p||G).add(o);return o},
  pln=(map,w,h,x,y,z,p)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,toneMapped:false}));o.position.set(x,y,z);(p||G).add(o);return o},
  dot=(col,r,x,y,z,p)=>{const o=new THREE.Mesh(new THREE.CircleGeometry(r,16),new THREE.MeshBasicMaterial({color:col,toneMapped:false}));o.position.set(x,y,z);p.add(o);return o};
 const D=2.85,ZC=-.425;const CT=ckShellTex(),TM=(map,r)=>new THREE.MeshStandardMaterial({map,bumpMap:map,bumpScale:2,roughness:r||.9,metalness:0,emissive:0x090b0d}),wallM=TM(CT.wall),ceilM=TM(CT.ceil),carM=TM(CT.carpet,.97),seatM=TM(CT.fabric,.8),gsM=TM(CT.shield,.96),leaM=M(0x2a2420,.55,.05);
 bx(2.6,.06,3.45,carM,0,-1.25,-.125);bx(2.6,.06,3.45,ceilM,0,1.15,-.125);bx(2.6,2.4,.08,wallM,0,-.05,1.6);
 for(const zz of[.35,-.75]){const dl=mesh(new THREE.CylinderGeometry(.09,.09,.02,18),new THREE.MeshBasicMaterial({color:0xfff2d0,toneMapped:false}),0,1.11,zz);G.add(dl)}
 bx(.95,1.95,.05,M(0x6c7378,.7),-.45,-.26,1.55);bx(1.02,.05,.07,dk2,-.45,.73,1.56);bx(.05,1.95,.07,dk2,-.95,-.26,1.56);bx(.05,1.95,.07,dk2,.05,-.26,1.56);bx(.04,.16,.05,mtl,-.12,-.3,1.5);bx(.1,.14,.02,blk,-.12,-.05,1.52);bx(.05,.012,.012,new THREE.MeshBasicMaterial({color:0x2cff7a,toneMapped:false}),-.12,-.0,1.51);
 G.add(mesh(new THREE.CylinderGeometry(.07,.07,.32,14),rd,-1.15,-.78,1.45),mesh(new THREE.CylinderGeometry(.02,.02,.1,8),mtl,-1.15,-.57,1.45));
 bx(.45,.08,.45,seatM,.9,-.45,1.2);bx(.45,.8,.08,seatM,.9,-.05,1.52);bx(.06,.8,.06,dk2,.9,-.85,1.2);
 for(const s of[-1,1]){bx(.08,2.4,1.9,wallM,s*1.29,-.05,.65);bx(.08,1.05,1.55,dk2,s*1.29,-.745,-1.075);bx(.08,.34,1.55,dk2,s*1.29,.98,-1.075);bx(.07,1.3,.1,dk,s*1.24,.39,-1.78);bx(.07,1.2,.08,dk,s*1.27,.38,-.35);bx(.1,.05,1.5,blk,s*1.27,-.19,-1.1);
  {const cbp=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.9),TM(CT.cb,.6));cbp.position.set(s*1.245,.15,.85);cbp.rotation.y=-s*Math.PI/2;G.add(cbp);bx(.03,.95,1.06,dk2,s*1.255,.15,.85)}
  {const sx=s*.5;bx(.5,.12,.52,seatM,sx,-.62,.15);bx(.46,.06,.5,seatM,sx,-.54,.15);bx(.5,.9,.14,seatM,sx,-.1,.46).rotation.x=-.08;bx(.1,.55,.2,seatM,sx-.2,-.45,.3);bx(.1,.55,.2,seatM,sx+.2,-.45,.3);
   bx(.3,.26,.12,leaM,sx,.52,.5);bx(.04,.3,.08,mtl,sx-.08,.36,.5);bx(.04,.3,.08,mtl,sx+.08,.36,.5);
   bx(.08,.05,.42,dk2,sx-s*.27,-.4,.12);bx(.04,.2,.05,dk,sx-s*.27,-.5,.3);
   bx(.045,.75,.012,M(0x15181a,.8),sx-.1,.2,.395);bx(.045,.75,.012,M(0x15181a,.8),sx+.1,.2,.395);bx(.06,.03,.014,mtl,sx,-.05,.4);
   bx(.3,.6,.3,dk,sx,-.95,.2);bx(.44,.04,1.0,mtl,sx,-1.2,.3)}
  bx(.5,.45,1.1,dk2,s*1.02,-.98,-.15);bx(.36,.012,.5,blk,s*1.02,-.753,-.3);bx(.12,.012,.14,dkg,s*1.1,-.753,.25);
  G.add(mesh(new THREE.CylinderGeometry(.012,.012,.09,10).rotateZ(Math.PI/2),mtl,s*1.12,-.72,-.62),mesh(new THREE.SphereGeometry(.022,12,8),dkg,s*1.07,-.72,-.62));
  for(const o of[-.11,.11]){const p=bx(.14,.2,.02,mtl,s*.5+o,-1.08,-.68);p.rotation.x=-.5}bx(.4,.04,.3,dk2,s*.5,-1.2,-.62)}
 bx(2.6,.07,.3,dk,0,1.03,-1.8);bx(.06,1.2,.1,dk,0,.38,-1.8);bx(.06,1.2,.012,blk,0,.38,-1.745);bx(.012,1.2,.02,dk2,-.032,.38,-1.74);bx(.012,1.2,.02,dk2,.032,.38,-1.74);
 for(const s of[-1,1]){const ap=bx(.045,1.28,.08,dk,s*.8,.36,-1.8);ap.rotation.z=-s*.09;bx(.05,1.28,.012,blk,s*.8,.36,-1.752).rotation.z=-s*.09;
  bx(.06,.04,1.4,dk,s*1.27,.9,-1.0);bx(.06,.04,1.4,dk,s*1.27,-.2,-1.0);bx(.03,.04,1.4,blk,s*1.22,.77,-1.0)}
 bx(2.5,.05,.06,blk,0,.77,-1.77);bx(2.5,.04,.05,blk,0,-.19,-1.77);
 {const og=new THREE.Group();og.position.set(0,.89,-.69);og.rotation.x=1.133;og.scale.setScalar(1.2);G.add(og);bx(2.0,.05,.04,dk2,0,.25,0,og);bx(2.0,.05,.04,dk2,0,-.25,0,og);bx(.05,.5,.04,dk2,-.98,0,0,og);bx(.05,.5,.04,dk2,.98,0,0,og);bx(.05,.5,.04,dk2,0,0,0,og).visible=false}bx(2.4,.22,.05,dk2,0,1.04,-.99);bx(.05,.4,.75,dk2,-1.2,.95,-.7);bx(.05,.4,.75,dk2,1.2,.95,-.7);
 bx(2.5,.07,.65,gsM,0,-.255,-1.425);bx(2.5,.012,.6,gsM,0,-.214,-1.425);G.add(mesh(new THREE.CylinderGeometry(.035,.035,2.5,14).rotateZ(Math.PI/2),gsM,0,-.25,-1.1));bx(2.5,.4,.1,dk,0,-1.05,-.85);
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.76),new THREE.MeshBasicMaterial({map:KT.shn.t,transparent:true,opacity:.1,depthWrite:false,toneMapped:false}));gl.position.set(0,.16,-1.76);G.add(gl);gl.material.blending=THREE.AdditiveBlending;
 const PG=new THREE.Group();PG.position.set(0,-.522,-1.025);PG.rotation.x=-.4712;G.add(PG);
 const SH=[];const sheen=(w,h,x,y,z,p,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:KT.shn.t,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.position.set(x,y,z);m.renderOrder=6;p.add(m);SH.push({m,k});return m};
 const pan=pln(KT.pan.t,2.4,.6,0,0,0,PG);
 sheen(2.4,.6,0,0,.007,PG,.5);
 pln(KT.pfd.t,.42,.2,-.9,.025,.004,PG);{const mh=(y,top)=>{const o=pln(KT.eic.t,.3,.098,0,y,.004,PG),u=o.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,u.getY(i)*.5+(top?.5:0));return o};mh(.075,1);mh(-.027,0)}
 {const SBc=document.createElement('canvas');SBc.width=128;SBc.height=256;const SBt=new THREE.CanvasTexture(SBc);SBt.encoding=THREE.sRGBEncoding;SBt.anisotropy=MAXA;STBY={g:SBc.getContext('2d'),t:SBt};try{ckStby(STBY.g)}catch(_){}SBt.needsUpdate=true;pln(SBt,.1,.2,-.26,.025,.004,PG);
  for(const sx of[-1,1]){const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#0b0d0f';g.fillRect(0,0,256,128);g.strokeStyle='#59636b';g.lineWidth=4;g.strokeRect(2,2,252,124);g.save();g.shadowColor='#3ddc84';g.shadowBlur=10;g.fillStyle='#3ddc84';g.font='bold 34px monospace';g.textAlign='center';g.fillText('Std',128,48);g.restore();g.fillStyle='#8a949b';g.font='bold 14px sans-serif';g.fillText('BARO  LS  CSTR  WPT  VOR.D',128,76);for(let i=0;i<5;i++){g.fillStyle='#2b3238';g.fillRect(24+i*42,88,34,26);g.fillStyle=i%2?'#2cff7a':'#ffb020';g.fillRect(30+i*42,92,22,3)}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;pln(t,.2,.1,sx*.62,.19,.004,PG)}}pln(KT.nd.t,.3,.2,-.5,.025,.004,PG);pln(KT.mcp.t,.88,.11,0,.19,.004,PG);const EXT=[pln(KT.pfd2.t,.42,.2,.9,.025,.004,PG),pln(KT.nd2.t,.3,.2,.5,.025,.004,PG)],LCDM=[];
 {const lm=new THREE.MeshBasicMaterial({map:KT.lcd.t,transparent:true,depthWrite:false,toneMapped:false});[[.42,-.9],[.3,-.5],[.3,0],[.3,.5],[.42,.9]].forEach(a=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(a[0],.2),lm);o.position.set(a[1],.025,.006);o.renderOrder=5;PG.add(o);LCDM.push(o)})}
 sheen(.42,.2,-.9,.025,.008,PG,1);sheen(.3,.2,-.5,.025,.008,PG,1);sheen(.3,.2,0,.025,.008,PG,1);sheen(.3,.2,.5,.025,.008,PG,1);sheen(.42,.2,.9,.025,.008,PG,1);sheen(.88,.11,0,.19,.008,PG,.8);SH.push({m:gl,k:1.2});
 const mkLens=(x,a,b)=>{const c=document.createElement('canvas');c.width=128;c.height=112;const g=c.getContext('2d');g.fillStyle='#f4f1ea';g.fillRect(0,0,128,112);
  const gr=g.createRadialGradient(64,56,10,64,56,84);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.3)');g.fillStyle=gr;g.fillRect(0,0,128,112);
  g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=2;g.strokeRect(3,3,122,106);g.beginPath();g.moveTo(8,56);g.lineTo(120,56);g.stroke();
  g.fillStyle='#4a4a4a';g.font='bold 25px sans-serif';g.textAlign='center';g.fillText(a,64,42);g.fillText(b,64,86);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXA;
  bx(.07,.062,.012,blk,x,.19,.0,PG);bx(.062,.054,.004,mtl,x,.19,.0055,PG);
  const o=new THREE.Mesh(new THREE.PlaneGeometry(.054,.047),new THREE.MeshBasicMaterial({map:t,color:0x3a0c08,toneMapped:false}));o.position.set(x,.19,.0078);PG.add(o);return o};
 const WM=mkLens(-1.12,'MASTER','WARN'),CM=mkLens(-1.04,'MASTER','CAUT'),WG=[0xff3b2a,0xffa020].map((col,i)=>{const m=new THREE.MeshBasicMaterial({map:glowTex(),color:col,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),o=new THREE.Mesh(new THREE.PlaneGeometry(.2,.17),m);o.position.set(-1.12+i*.08,.19,.016);o.renderOrder=8;PG.add(o);return o}),
  gls=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.06,metalness:0,transparent:true,opacity:.2,depthWrite:false});
 {for(const x of[-1.12,-1.04]){const d=new THREE.Mesh(new THREE.PlaneGeometry(.056,.049),gls);d.position.set(x,.19,.0085);d.renderOrder=6;PG.add(d)}}
 
  const GLW=[];{const gm=(w,h,x,y,c,k)=>{const m=new THREE.MeshBasicMaterial({map:glowTex(),color:c,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});m.userData.k=k;const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,.012);o.renderOrder=7;PG.add(o);GLW.push(m)};
   gm(.7,.45,-.9,.025,0x9fe8ff,1);gm(.5,.4,-.5,.025,0x9fe8ff,.9);gm(.5,.4,0,.025,0x9fffd0,.9);gm(.5,.4,.5,.025,0x9fe8ff,.9);gm(.7,.45,.9,.025,0x9fe8ff,1);gm(1.5,.3,0,.19,0xffa030,.8);gm(2.4,.22,0,-.2,0xff9a30,.45)}
  const GL=[.6,.65,.7].map(x=>dot(0x16261c,.014,x,-.1,.005,PG));
 const ES=[-.13,0,.13].map(x=>{const lamp=dot(0xff3b2a,.013,x,-.158,.006,PG);bx(.05,.07,.01,blk,x,-.225,.004,PG);const lv=new THREE.Group();lv.position.set(x,-.225,.01);PG.add(lv);lv.add(mesh(new THREE.CylinderGeometry(.006,.006,.045,8).rotateX(Math.PI/2),mtl,0,0,.022));const tip=new THREE.Mesh(new THREE.SphereGeometry(.011,10,8),new THREE.MeshBasicMaterial({color:0xff3b2a,toneMapped:false}));tip.position.set(0,0,.047);lv.add(tip);return{lamp,lv,tip}});
  const GH=new THREE.Group();GH.position.set(.65,-.175,.012);PG.add(GH);
 GH.add(mesh(new THREE.CylinderGeometry(.009,.009,.05,8).rotateX(Math.PI/2),mtl,0,0,.025),mesh(new THREE.CylinderGeometry(.026,.026,.014,16).rotateX(Math.PI/2),rd,0,0,.056));
 const FK=[-.2871,-.1152,.0568,.2287].map(x=>{const kn=new THREE.Group();kn.position.set(x,.19,.006);PG.add(kn);kn.add(mesh(new THREE.CylinderGeometry(.021,.023,.016,20).rotateX(Math.PI/2),(()=>{const m=M(0x15181a,.35,.7);m.flatShading=true;return m})(),0,0,.008));kn.add(mesh(new THREE.CylinderGeometry(.015,.015,.006,24).rotateX(Math.PI/2),mtl,0,0,.018));bx(.003,.012,.002,M(0xf2f4f5,.4),0,.009,.022,kn);return kn});
 const MCL=(()=>{const c=document.createElement('canvas');c.width=256;c.height=440;const g=c.getContext('2d');g.fillStyle='#14181b';g.fillRect(0,0,256,440);g.strokeStyle='#4a545b';g.lineWidth=3;g.strokeRect(2,2,252,436);
  g.fillStyle='#020503';g.fillRect(18,14,220,166);g.strokeStyle='#000';g.lineWidth=4;g.strokeRect(18,14,220,166);
  g.font='bold 14px monospace';g.textAlign='center';g.fillStyle='#fff';g.fillText('ACTIVE / F-PLN',128,34);
  g.textAlign='left';const ln=[['FROM','#9fb3c1'],['  '+(typeof RW!='undefined'&&RW[0]?RW[0].sn:'----'),'#2cff7a'],['TO','#9fb3c1'],['  ----','#ff6bd6'],['DIST  TIME','#9fb3c1'],['  ---   --:--','#3dc0ff']];
  ln.forEach((l,i)=>{g.fillStyle=l[1];g.fillText(l[0],26,58+i*20)});
  g.fillStyle='#2cff7a';g.fillText('<RETURN',26,174);
  g.fillStyle='#59636b';for(let i=0;i<6;i++){g.fillRect(4,28+i*24,10,12);g.fillRect(242,28+i*24,10,12)}
  const fk=['DIR','PROG','PERF','INIT','DATA','F-PLN','RAD','FUEL','SEC','ATC','MENU','AIRPT'];
  fk.forEach((t,i)=>{const x=14+(i%4)*58,y=192+Math.floor(i/4)*24;g.fillStyle='#2b3238';g.fillRect(x,y,52,19);g.strokeStyle='#07090a';g.lineWidth=2;g.strokeRect(x,y,52,19);g.fillStyle='#e6ebee';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText(t,x+26,y+13)});
  const ks=['1','2','3','4','5','6','7','8','9','.','0','+/-'].concat('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),['/','SP','DEL','CLR']);
  ks.forEach((t,i)=>{const x=13+(i%6)*40,y=270+Math.floor(i/6)*23;g.fillStyle=i<12?'#3a4249':'#2b3238';g.fillRect(x,y,35,18);g.strokeStyle='#07090a';g.lineWidth=2;g.strokeRect(x,y,35,18);g.fillStyle='#e6ebee';g.font='bold 11px sans-serif';g.textAlign='center';g.fillText(t,x+17,y+13)});
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXA;MCDR={c,g,t};
  return[-.135,.135].map(x=>{const gm=new THREE.Group();gm.position.set(x,-.615,-.5);gm.rotation.x=-1.25;G.add(gm);bx(.158,.2618,.05,dk2,0,0,-.0245,gm);
   const pl=new THREE.Mesh(new THREE.PlaneGeometry(.15,.2578),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));pl.position.z=.0015;gm.add(pl);bx(.13,.06,.3,dk,x,-.695,-.5);bx(.13,.08,.06,dk,x,-.66,-.62);return pl})})();
 const yk=M(0x16191c,.5,.3),rub=M(0x0b0c0d,.9),YK=[];
  for(const s of[-1,1]){const y=new THREE.Group();y.position.set(s*.95,-.752,-.15);G.add(y);
   bx(.1,.026,.13,dk2,0,.01,0,y);bx(.07,.012,.1,blk,0,.026,0,y);
   y.add(mesh(new THREE.CylinderGeometry(.03,.04,.03,18),rub,0,.04,0));
   const pv=new THREE.Group();pv.position.set(0,.055,0);y.add(pv);const wh=new THREE.Group();pv.add(wh);
   wh.add(mesh(new THREE.CylinderGeometry(.012,.016,.07,12),yk,0,.03,0));
   const hd=new THREE.Group();hd.position.set(0,.1,0);hd.rotation.set(-.1,0,s*.2);wh.add(hd);
   bx(.04,.1,.054,yk,0,.02,0,hd);bx(.046,.026,.06,yk,0,.07,-.002,hd);
   hd.add(mesh(new THREE.CylinderGeometry(.008,.008,.006,12),rd,0,.087,-.014));hd.add(mesh(new THREE.SphereGeometry(.006,8,6),blk,0,.087,.016));
   bx(.012,.03,.014,blk,0,.03,-.034,hd);bx(.05,.04,.05,yk,s*.03,-.04,.012,hd);
   YK.push({g:pv,wh})}
 bx(.46,.16,.9,dk2,0,-.8,-.35);bx(.4,.01,.8,blk,0,-.715,-.35);bx(.11,.03,.2,dk2,0,-.72,-.52);for(let i=0;i<6;i++)bx(.016,.004,.016,new THREE.MeshBasicMaterial({color:i%3?0xffa030:0x2cff7a,toneMapped:false}),-.032+(i%3)*.032,-.703,-.58+Math.floor(i/3)*.04);
 const TW=[];for(const s of[-1,1]){bx(.032,.004,.46,M(0x000000),s*.05,-.7135,-.12);
  {const tw=new THREE.Group();tw.position.set(s*.21,-.70,-.2);tw.scale.setScalar(1.7);G.add(tw);const wm=M(0x15181a,.55,.2),wh=M(0xf2f4f5,.4);
   tw.add(mesh(new THREE.CylinderGeometry(.07,.07,.034,32).rotateZ(Math.PI/2),wm,0,0,0));tw.add(mesh(new THREE.CylinderGeometry(.05,.05,.04,24).rotateZ(Math.PI/2),dkg,0,0,0));
   for(let i=0;i<24;i++){const a=i/24*Math.PI*2,b=bx(.036,.014,.008,i%6==0?wh:blk,0,Math.sin(a)*.072,Math.cos(a)*.072,tw);b.rotation.x=-a}
   bx(.07,.05,.16,dk2,s*.21,-.74,-.2);bx(.016,.016,.04,rd,s*.21,-.565,-.2);TW.push(tw)}}
 {const rm=pln(CT.rmp,.34,.12,0,-.708,-.29);rm.rotation.x=-1.37;rm.material.color.setScalar(1)}
 let PLT=null;const WPR=[];
 {const c=document.createElement('canvas');c.width=300;c.height=800;const g=c.getContext('2d');g.fillStyle='rgba(230,235,238,.92)';g.strokeStyle='rgba(230,235,238,.85)';g.lineWidth=2;g.font='bold 15px sans-serif';g.textAlign='center';
  [[735,'IDLE'],[640,'CLB'],[545,'TOGA']].forEach(a=>{for(const x of[100,200]){g.beginPath();g.moveTo(x-20,a[0]);g.lineTo(x-10,a[0]);g.moveTo(x+10,a[0]);g.lineTo(x+20,a[0]);g.stroke()}g.fillText(a[1],150,a[0]+5)});
  g.font='bold 12px sans-serif';for(let f=0;f<4;f++){const y=630+.14*Math.sin(.5-f*.3)*1000;g.beginPath();g.moveTo(40,y);g.lineTo(52,y);g.stroke();g.fillText(String(f),64,y+4)}g.fillText('FLAP',33,470);
  [[0,'RET'],[1,'FULL']].forEach(a=>{const y=630+.14*Math.sin(.45-a[0]*.95)*1000;g.beginPath();g.moveTo(248,y);g.lineTo(260,y);g.stroke();g.fillText(a[1],236,y+4)});g.fillText('SPD BRK',267,470);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXA;
  PLT=new THREE.Mesh(new THREE.PlaneGeometry(.3,.8),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));PLT.position.set(0,-.7085,-.35);PLT.rotation.x=-Math.PI/2;PLT.renderOrder=2;G.add(PLT)}
 const lever=(x,len,m,h)=>{const l=new THREE.Group();l.position.set(x,-.72,-.12);G.add(l);bx(.058,.012,.4,blk,x,-.712,-.12);bx(.07,.02,.07,dkg,0,.005,0,l);l.add(mesh(new THREE.CylinderGeometry(.014,.018,len,12),mtl,0,len/2,0));const hd=new THREE.Group();hd.position.set(0,len,0);l.add(hd);bx(.07,.09,.11,m,0,.04,-.012,hd);bx(.074,.012,.114,mtl,0,.09,-.012,hd);for(let i=0;i<4;i++)bx(.058,.004,.008,blk,0,.01+i*.016,.036,hd);if(m===dk)hd.add(mesh(new THREE.CylinderGeometry(.009,.009,.006,10).rotateX(Math.PI/2),rd,0,.05,.037));return l};
 const TL=[lever(-.05,.26,dk),lever(.05,.26,dk)],FL=lever(-.14,.14,mtl),SB=lever(.14,.14,rd);
 const OG=pln(KT.ovh.t,1.9,.475,0,.89,-.69);OG.rotation.x=1.133;OG.scale.setScalar(1.2);
 {const c=document.createElement('canvas');c.width=2048;c.height=512;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;OVD={g:c.getContext('2d'),t,sig:''};const m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.475),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));m.position.z=.0045;m.renderOrder=4;OG.add(m);try{ovhDyn(true)}catch(_){}}
 {const c=document.createElement('canvas');c.width=1024;c.height=56;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXA;OAN={g:c.getContext('2d'),t};try{ckOan(OAN.g)}catch(_){}t.needsUpdate=true;pln(t,1.9,.104,0,.29,.03,OG)}
 {const mm=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.475),new THREE.MeshBasicMaterial({map:KT.mim.t,transparent:true,depthWrite:false,toneMapped:false}));mm.position.z=.003;mm.renderOrder=2;OG.add(mm);
  const fr=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),M(0x0a0c0e,.8),40),sc2=new THREE.InstancedMesh(new THREE.CylinderGeometry(.004,.004,.003,8).rotateX(Math.PI/2),mtl,40),o=new THREE.Object3D(),px=v=>(v/1024-.5)*1.9,py=v=>(.5-v/256)*.475;
  for(let k=0;k<0;k++){const x0=18+k*100,y0=22,w=88,h=212,cx=px(x0+w/2),cy=py(y0+h/2),ww=w/1024*1.9,hh=h/256*.475,t=.0035;
   [[0,hh/2,ww,t],[0,-hh/2,ww,t],[-ww/2,0,t,hh],[ww/2,0,t,hh]].forEach((e,i)=>{o.position.set(cx+e[0],cy+e[1],.0035);o.scale.set(e[2],e[3],.005);o.rotation.set(0,0,0);o.updateMatrix();fr.setMatrixAt(k*4+i,o.matrix)});
   [[-1,1],[1,1],[-1,-1],[1,-1]].forEach((e,i)=>{o.position.set(cx+e[0]*(ww/2-.008),cy+e[1]*(hh/2-.008),.004);o.scale.set(1,1,1);o.rotation.set(0,0,rnd(0,3));o.updateMatrix();sc2.setMatrixAt(k*4+i,o.matrix)})}
  [fr,sc2].forEach(m=>{m.frustumCulled=false;OG.add(m)});drawMimic()}
 const BLM=[];{const bm=(cv,w,h,par,z)=>{const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.position.z=z;m.renderOrder=6;m.material.color.setHex(0xffa84a);par.add(m);BLM.push(m)};bm(KT.ovhG,1.9,.475,OG,.005);bm(KT.panG,2.4,.6,PG,.0065)}
 const OS=(()=>{const bg=new THREE.CylinderGeometry(.013,.015,.01,16).rotateX(Math.PI/2).translate(0,0,.004),sg=new THREE.CylinderGeometry(.0035,.0045,.04,10).rotateX(Math.PI/2),tg=new THREE.SphereGeometry(.008,12,8),FK={'230,56':'fuel','430,56':'e0','456,56':'e1','530,56':'lt'},kk=s=>FK[s[0]+','+s[1]],pos=s=>[((s[0]+10)/1024-.5)*1.9,(.5-(s[1]+19)/256)*.475],dec=OVS.filter(s=>!kk(s)),N=dec.length,ib=new THREE.InstancedMesh(bg,mtl,N),is=new THREE.InstancedMesh(sg,mtl,N),it=new THREE.InstancedMesh(tg,new THREE.MeshBasicMaterial({toneMapped:false}),N),g0=new THREE.Object3D(),l0=new THREE.Object3D(),s0=new THREE.Object3D(),cc=new THREE.Color();g0.add(l0);l0.add(s0);
  dec.forEach((s,i)=>{const[x,y]=pos(s);g0.position.set(x,y,.006);l0.rotation.x=s[2]?-.5:.5;s0.position.z=.02;g0.updateMatrixWorld(true);ib.setMatrixAt(i,g0.matrixWorld);is.setMatrixAt(i,s0.matrixWorld);s0.position.z=.042;g0.updateMatrixWorld(true);it.setMatrixAt(i,s0.matrixWorld);it.setColorAt(i,cc.set(s[3]))});
  [ib,is,it].forEach(m=>{m.frustumCulled=false;OG.add(m)});
  return OVS.filter(kk).map(s=>{const k=kk(s),[x,y]=pos(s),gp=new THREE.Group();gp.position.set(x,y,.006);OG.add(gp);gp.add(new THREE.Mesh(bg,mtl));const lv=new THREE.Group();gp.add(lv);const sh=new THREE.Mesh(sg,mtl);sh.position.z=.02;lv.add(sh);const tip=new THREE.Mesh(tg,new THREE.MeshBasicMaterial({color:0xff3b2a,toneMapped:false}));tip.position.z=.042;lv.add(tip);return{k,lv,tip,g:CKA[k][1]}})})();
 {const kg=new THREE.CylinderGeometry(.011,.012,.012,16).rotateX(Math.PI/2).translate(0,0,.006),tg=new THREE.BoxGeometry(.0025,.011,.002).translate(0,.0045,.013),N=20,kb=new THREE.InstancedMesh(kg,M(0x0d0f11,.5,.3),N),kt=new THREE.InstancedMesh(tg,new THREE.MeshBasicMaterial({color:0xf2f4f5,toneMapped:false}),N),d0=new THREE.Object3D();
  for(let k=0;k<0;k++)for(let i=0;i<2;i++){const px=18+k*100+28+i*32,py=227;d0.position.set((px/1024-.5)*1.9,(.5-py/256)*.475,.006);d0.rotation.set(0,0,rnd(-2.4,2.4));d0.updateMatrix();kb.setMatrixAt(k*2+i,d0.matrix);kt.setMatrixAt(k*2+i,d0.matrix)}
  [kb,kt].forEach(m=>{m.frustumCulled=false;OG.add(m)})}
 {const aoT=(top)=>{const c=document.createElement('canvas');c.width=4;c.height=128;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(top?0:1,'rgba(0,0,0,.62)');gr.addColorStop(top?1:0,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,4,128);return new THREE.CanvasTexture(c)},tT=aoT(1),tB=aoT(0),
  ao=(w,h,x,y,z,ry,t,p)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));o.position.set(x,y,z);o.rotation.y=ry;o.renderOrder=3;(p||G).add(o);return o};
  for(const s of[-1,1]){ao(3.4,.55,s*1.235,.88,-.125,-s*Math.PI/2,tT);ao(3.4,.45,s*1.235,-1.0,-.125,-s*Math.PI/2,tB)}
  ao(2.5,.55,0,.88,1.55,Math.PI,tT);ao(2.5,.4,0,-1.02,1.55,Math.PI,tB);ao(2.4,.06,0,.272,.0046,0,tT,PG);
  const dg=document.createElement('canvas');dg.width=512;dg.height=256;{const g=dg.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(18,58,88,.6)');gr.addColorStop(.28,'rgba(18,58,88,0)');g.fillStyle=gr;g.fillRect(0,0,512,256);for(let i=0;i<900;i++){g.fillStyle='rgba(255,255,255,'+rnd(.02,.09)+')';g.fillRect(rnd(0,512),rnd(0,256),rnd(1,2.2),rnd(1,2.2))}g.strokeStyle='rgba(255,255,255,.05)';g.lineWidth=1.5;for(const cx of[110,402]){for(let r=60;r<250;r+=26){g.beginPath();g.arc(cx,256,r,Math.PI*1.1,Math.PI*1.9);g.stroke()}}}
  const dp=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.8),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(dg),transparent:true,depthWrite:false,toneMapped:false}));dp.position.set(0,.38,-1.742);dp.renderOrder=4;G.add(dp);
  for(const s of[-1,1]){const w2=new THREE.Group();w2.position.set(s*.7,-.16,-1.715);w2.rotation.z=s*1.45;G.add(w2);w2.add(mesh(new THREE.CylinderGeometry(.022,.022,.02,14).rotateX(Math.PI/2),mtl,0,0,.004));bx(.022,.62,.012,mtl,0,.31,0,w2);bx(.018,.52,.012,M(0x0a0a0a,.6),.03,.34,.008,w2);bx(.022,.012,.008,blk,.014,.14,.004,w2);bx(.022,.012,.008,blk,.014,.58,.004,w2);WPR.push({g:w2,s:-s})}}
 const L=new THREE.PointLight(0xeaf3ff,0,5.2,2);L.position.set(0,2.8,-13.9);P.add(L);const L2=new THREE.PointLight(0xeaf3ff,0,3.6,2);L2.position.set(0,2.5,-14.9);P.add(L2);L.userData.L2=L2;
 const mkL=(c,d,x,y,z,iv)=>{const l=new THREE.PointLight(c,0,d,2);l.position.set(x,2.5+y,-13.6+z);P.add(l);return{l,i:iv}};
 const LX=[mkL(0xfff2d8,4.2,0,1.0,.35,[.12,.25,0]),mkL(0xffa550,3.4,0,.85,-.8,[0,.3,.9]),mkL(0xffa550,3.4,0,-.45,-.7,[0,.3,.85]),mkL(0xff9a40,3.4,0,-.5,.1,[0,.2,.65])];
 /* 줄(스트립) 조명: 돔 점광원 대신 패널 모서리를 따라 늘어선 LED 라인 + 길게 번지는 빛 + 라인 위에 나란히 놓은 낮은 광원 */
 const STR=[],SPL=[],SLT=[];
 {L.visible=false;L2.visible=false;LX.forEach(o=>o.l.visible=false);
  const ln=(par,w,h,x,y,z,c,k,rx)=>{const m=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0,toneMapped:false,depthWrite:false});m.userData.k=k;const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.renderOrder=8;if(rx)o.rotation.x=rx;par.add(o);STR.push(m);return o},
  sp=(par,w,h,x,y,z,c,k,rx)=>{const m=new THREE.MeshBasicMaterial({map:glowTex(),color:c,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});m.userData.k=k;const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.renderOrder=7;if(rx)o.rotation.x=rx;par.add(o);SPL.push(m);return o},
  pl2=(x,y,z,c,d,iv)=>{const l=new THREE.PointLight(c,0,d,2);l.position.set(x,y,z);G.add(l);SLT.push({l,i:iv})};
  // 오버헤드 패널: 위·아래 모서리 라인 + 초록/흰 백라이트 줄 (실제 A320 오버헤드처럼)
  ln(OG,1.9,.008,0,-.232,.004,0xff9a3c,.45);
  [.1,-.1].forEach(y=>ln(OG,1.8,.004,0,y,.004,0xff9a3c,.3));
  sp(OG,2.1,.3,0,0,.006,0xff9a3c,.25);
  // 글레어실드 뒷모서리·윗모서리 라인
  ln(G,2.4,.012,0,-.236,-1.07,0xff9a3c,.8);ln(G,2.4,.014,0,-.212,-1.2,0xff9a3c,.6,-Math.PI/2);sp(G,2.5,.22,0,-.2,-1.12,0xff9a3c,.6,-Math.PI/2);
  // 계기 패널 윗모서리, 페데스탈 양옆 호박색 라인
  ln(PG,2.4,.008,0,.298,.014,0xff9a3c,.7);
  [-.17,.17].forEach(x=>ln(G,.008,.7,x,-.708,-.35,0xff9a3c,.9,-Math.PI/2));sp(G,.5,.8,0,-.706,-.35,0xff9a3c,.8,-Math.PI/2);
  // 광원: 오버헤드 라인 아래 3개, 글레어실드 2개, 페데스탈 1개 (기존 6개 점광원 자리를 대체)
  [-.7,0,.7].forEach(x=>pl2(x,.62,-.45,0xff9a3c,2,[.02,.07,.12]));
  [-.6,.6].forEach(x=>pl2(x,-.12,-1.15,0xff9a3c,2.4,[.05,.14,.28]));
  pl2(0,-.6,-.35,0xff9a3c,2.2,[0,.25,.7])}
 const BT=CKB.map(([x,y,l,k])=>{const S={ap:[0x244a33,0x14803a],nav:[0x244a33,0x14803a],ln2:[0x244a33,0x14803a],wp:[0x1f3a52,0x14803a],e0:[0x4a3a1c,0x14803a],e1:[0x4a3a1c,0x14803a],fuel:[0x4a3a1c,0x9a6a10],lt:[0x4a4a2c,0x8a8a20],mt:[0x4a2424,0x9a2a20],gr:[0x1f3a52,0x14803a],fl:[0x3a3f46,0x1a6a9a],sb:[0x4a2424,0x9a2a20],dim:[0x2b2f34,0x555555],vw:[0x2b2f34,0x555555]}[k]||(['nl','bc','st2','ln','tx'].includes(k)?[0x2b3138,0x1a6a9a]:[0x3a434b,0x14803a]),ro=k=='mt'||k=='vw'||k=='dim',wd=k=='gr'||k=='fl'||k=='sb',mt=new THREE.MeshStandardMaterial({color:S[0],roughness:.4,metalness:.3,emissive:0x000000}),cap=new THREE.Mesh(ro?new THREE.CylinderGeometry(.02,.022,.02,20).rotateX(Math.PI/2):rbox(wd?.05:.044,.038,.02),mt);cap.position.set(x,y,.01);PG.add(cap);return{x,y,l,k,cap,mt,oc:S[1],g:CKA[k][1]}});
 const PWO=[],PWB=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return{c,g:c.getContext('2d'),t}})();
 {const mk=(par,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:0x020304,transparent:true,opacity:1,depthWrite:false,toneMapped:false}));m.position.set(x,y,z);m.renderOrder=9;par.add(m);PWO.push(m)};
  mk(PG,.42,.2,-.9,.025,.0095);mk(PG,.3,.2,-.5,.025,.0095);mk(PG,.3,.2,0,.025,.0095);mk(PG,.3,.2,.5,.025,.0095);mk(PG,.42,.2,.9,.025,.0095);mk(PG,.1,.2,-.26,.025,.0095);mk(PG,.88,.11,0,.19,.0095);mk(OG,1.9,.104,0,.29,.031);MCL.forEach(pl=>mk(pl.parent,.15,.2578,0,0,.0025))}
 const R0={PDK:padBuild(G,bx,dk2,mtl,M),PWO,PWB,FK,STBY,SH,G,L,pan,OG,YK,TL,TW,FL,SB,GH,GL,WM,CM,WG,ES,PG,BT,OS,MC:MCL,LX,STR,SPL,SLT,GLW,PLT,EXT,LCDM,BLM,WPR};ckHotInit(R0);return R0}
let OAN=null;function ckOan(g){g.fillStyle='#0a0c0e';g.fillRect(0,0,1024,56);const L=[['ENG 1 FIRE',st.fire[0]>0,'#ff3b2a'],['ENG 2 FIRE',st.fire[1]>0,'#ff3b2a'],['ENG 1 OFF',!!st.cut[0],'#ffb020'],['ENG 2 OFF',!!st.cut[1],'#ffb020'],['FUEL LOW',!!st.fsys&&st.fuel<2500,'#ffb020'],['GEAR DN',!!st.gt,'#2cff7a'],['A/P ON',!!ap.on,'#2cff7a'],['SPD BRK',!!st.spl,'#ffb020']];L.forEach((a,i)=>{const x=8+i*126;g.fillStyle=a[1]?a[2]:'#14181b';g.fillRect(x,6,116,44);g.strokeStyle='#59636b';g.lineWidth=3;g.strokeRect(x,6,116,44);g.fillStyle=a[1]?'#050505':'#ffbe6a';g.globalAlpha=a[1]?1:.55;g.font='bold 18px sans-serif';g.textAlign='center';g.fillText(a[0],x+58,35);g.globalAlpha=1})}
let STBY=null;function ckStby(g){g.fillStyle='#07090b';g.fillRect(0,0,128,256);const d=(cy,v,mx,t)=>{g.save();g.translate(64,cy);g.fillStyle='#0d1114';g.beginPath();g.arc(0,0,54,0,7);g.fill();g.strokeStyle='#cfd6dc';g.lineWidth=2;g.stroke();for(let i=0;i<=10;i++){const a=2.356+i/10*4.712;g.beginPath();g.moveTo(Math.cos(a)*44,Math.sin(a)*44);g.lineTo(Math.cos(a)*52,Math.sin(a)*52);g.stroke()}const a=2.356+cl(v/mx,0,1)*4.712;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*40,Math.sin(a)*40);g.stroke();g.fillStyle='#9fb3c1';g.font='bold 14px sans-serif';g.textAlign='center';g.fillText(t,0,26);g.restore()};d(66,st.ias*1.944,400,'IAS kt');d(190,P.position.y*3.281,40000,'ALT ft')}
function KT0(){return CKT}
function mwAck(){const t=$('al').textContent;if(!t)return toast('확인할 경고/주의 없음');MWACK=t;$('al').classList.add('ack');toast('MASTER WARNING/CAUTION 확인 — 점멸·경고음 정지','g')}

/* APU 배기 아지랑이: 화면 일부를 텍스처로 복사해 배기구 뒤쪽 영역에서 굴절(일렁임) 왜곡 */
var HZ=null;
function hazeInit(){const Z=768,tex=new THREE.DataTexture(new Uint8Array(Z*Z*4),Z,Z,THREE.RGBAFormat);tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.generateMipmaps=false;
 const mat=new THREE.ShaderMaterial({uniforms:{tBack:{value:tex},uOrigin:{value:new THREE.Vector2()},uSize:{value:Z},uTime:{value:0},uPx:{value:4},uFade:{value:0}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform sampler2D tBack;uniform vec2 uOrigin;uniform float uSize,uTime,uPx,uFade;varying vec2 vUv;void main(){vec2 p=vUv-.5;float r=length(p*vec2(1.0,1.1));float mask=smoothstep(.5,.08,r)*uFade;if(mask<=.001)discard;vec2 sp=gl_FragCoord.xy-uOrigin;if(sp.x<2.||sp.y<2.||sp.x>uSize-2.||sp.y>uSize-2.)discard;float t=uTime;vec2 q=vec2(vUv.x*7.0,vUv.y*9.0-t*2.2);float nx=sin(q.x*2.3+q.y*1.7+t*1.3)+sin(q.y*3.1-q.x*1.9-t*.9)*.7+sin(q.x*5.2+q.y*4.1+t*2.1)*.4;float ny=sin(q.x*1.7-q.y*2.2-t*1.1)+sin(q.y*2.9+q.x*2.4+t*1.7)*.7+sin(q.x*4.4-q.y*5.3-t*1.9)*.4;vec2 off=vec2(nx,ny)*uPx*.45*mask;vec2 uv=clamp((sp+off)/uSize,vec2(.003),vec2(.997));gl_FragColor=vec4(texture2D(tBack,uv).rgb,min(1.0,mask*1.6));}',
 transparent:true,depthWrite:false,depthTest:true});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mat);m.renderOrder=40;m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.visible=false;
 HZ={S:Z,tex,mat,m,v2:new THREE.Vector2(),o:new THREE.Vector2(),pc:new THREE.Vector3(),p:new V3(),d:new V3(),n:0,bad:0};
 m.onBeforeRender=(r,sc,cam)=>{if(cam!==C||HZ.bad)return;const u=mat.uniforms;HZ.pc.copy(m.position).applyMatrix4(cam.matrixWorldInverse);if(HZ.pc.z>-.5){u.uFade.value=0;return}
  r.getDrawingBufferSize(HZ.v2);const bw=HZ.v2.x,bh=HZ.v2.y,Z2=HZ.S;if(bw<Z2||bh<Z2){HZ.bad=1;u.uFade.value=0;m.visible=false;return}
  HZ.pc.copy(m.position).project(cam);const ox=Math.max(0,Math.min(bw-Z2,Math.round((HZ.pc.x*.5+.5)*bw-Z2/2))),oy=Math.max(0,Math.min(bh-Z2,Math.round((HZ.pc.y*.5+.5)*bh-Z2/2)));HZ.o.set(ox,oy);
  const gl=r.getContext();if(HZ.n<8)gl.getError();r.copyFramebufferToTexture(HZ.tex,HZ.o);if(HZ.n++<8&&gl.getError()){HZ.bad=1;u.uFade.value=0;m.visible=false;return}
  u.uOrigin.value.copy(HZ.o)};S.add(m)}
const WPN=['OFF','SLOW','FAST'];
function wpCycle(){wpSet((WPM+1)%3)}
/* 와이퍼: 크랭크식 코사인 왕복(양 끝에서 속도 0) · OFF 시 현재 왕복을 마치고 정위치(수평 파킹)에 정지 */
function wpTick(dt){if(!CK||!CK.WPR)return;const f=WPM==2?1.5:.8;if(WPM)WPPH=(WPPH+dt*f)%1;else if(WPPH>0){WPPH+=dt*.8;if(WPPH>=1)WPPH=0}const u=.5-.5*Math.cos(WPPH*6.2832),a=1.45-1.8*u;for(const w of CK.WPR)w.g.rotation.z=-w.s*a}
function ckUpdate(dt,fr){pwrTick(dt);if(!CK)return;const on=CK.G.visible;{const pw=PWR&&PWR.ok?1:0;if(CK.SLT)CK.SLT.forEach(o=>o.l.intensity=on&&pw?o.i[tod]*CKBR:0);if(CK.STR)CK.STR.forEach(m=>m.opacity=on?[.5,.85,1][tod]*pw*(m.userData.k||1)*Math.min(1.2,CKBR):0);if(CK.SPL)CK.SPL.forEach(m=>m.opacity=on?[.03,.12,.26][tod]*pw*(m.userData.k||1)*Math.min(1.3,CKBR):0)}CK.L.intensity=on?[.28,.5,.8][tod]:0;if(CK.LX)CK.LX.forEach(o=>o.l.intensity=on?o.i[tod]:0);if(CK.GLW){const gk=[.04,.12,.3][tod];CK.GLW.forEach(m=>m.opacity=gk*(m.userData.k||1))}if(CK.L.userData.L2)CK.L.userData.L2.intensity=on?[.14,.24,.4][tod]:0;ckGlare(on);ckVig(on);ckFilm(on);ckQual(on);if(!on){CKEX=1;return}wpTick(dt);
 {const sf=[1,.5,.12][tod],tx=KT0().shn.t;tx.offset.set(-LK.y*.7,LK.p*.7);for(const o of CK.SH)o.m.material.opacity=(.07+.05*Math.min(1,Math.abs(LK.y)*2+Math.abs(LK.p)*2))*o.k*sf*(1+Math.max(0,SUND.y)*.8)*(GFX=='low'?0:1)}const KT=CKT,k=Math.min(1,dt*10);ckHotTick(dt);padTick(dt,fr);
 const br=[1,.85,.62][tod]*CKBR;if(CK.PLT)CK.PLT.material.color.setScalar(br*.85);CK.BLM.forEach(m=>m.material.opacity=CKQ>0?[.08,.3,.6][tod]*Math.min(1.3,CKBR):0);CK.pan.material.color.setRGB(br,br*(tod>0?.9:1),br*(tod>0?.74:1));CK.OG.material.color.setRGB(br*.9,br*.9*(tod>0?.9:1),br*.9*(tod>0?.72:1));if(CK.MC)CK.MC.forEach(m=>m.material.color.setScalar(br));
 CK.YK.forEach(y=>{y.wh.rotation.z+=(-ctl.r*.35-y.wh.rotation.z)*k;y.g.rotation.x+=(ctl.p*.3-y.g.rotation.x)*k});
 CK.TL.forEach(l=>l.rotation.x=.55-st.thr);CK.TW.forEach(w=>w.rotation.x+=(st.trim*8-w.rotation.x)*k);CK.FL.rotation.x=.5-st.flap/3*.9;CK.SB.rotation.x=.45-st.sp*.95;
 CK.GH.position.y+=((st.gt?-.235:-.175)-CK.GH.position.y)*k*.6;
 CK.BT.forEach(b=>{const on=b.g?b.g():0,f=b.hs?b.hs.userData.fl:0;b.cap.position.z=.01-.007*f;b.mt.emissive.setHex(on?b.oc:f>.1?0x555555:0)});
 CK.OS.forEach(s=>{const on=s.g();s.lv.rotation.x+=((on?-.5:.5)-s.lv.rotation.x)*k;s.tip.material.color.setHex(on?0x2cff7a:0xff3b2a)});
 const gc=st.gd>.95?0x2cff7a:st.gd<.05?0x16261c:0xff3b2a;
  {const bl2=performance.now()%600<300,sx=[0,1].map(i=>!st.cut[i]&&ew(i)&&!st.edead[i]);sx.push(!!st.fsys);CK.ES.forEach((e,i)=>{const on=sx[i],f=i<2&&st.fire[i]>0;e.lamp.material.color.setHex(f?(bl2?0xffb020:0xff3b2a):on?0x2cff7a:0xff3b2a);e.tip.material.color.setHex(on?0x2cff7a:0xff3b2a);e.lv.rotation.x+=((on?-.5:.5)-e.lv.rotation.x)*k})}
  if(0){const g=KT.ovh.g;g.drawImage(KT.ovhB,0,0,1024,256);const sw=(x,y,on)=>tog(g,x,y,on,on?'#2fcf6c':'#e03a2a');[0,1].forEach(i=>sw(430+i*26,56,!st.cut[i]&&ew(i)&&!st.edead[i]));sw(230,56,!!st.fsys);sw(530,56,tod>0);KT.ovh.t.needsUpdate=true}
  CK.GL.forEach(m=>m.material.color.setHex(gc));
 const al0=$('al').textContent;if(!al0)MWACK='';const al=al0&&al0!==MWACK?al0:'',bl=performance.now()%700<350;const cp=al?al.split(' · '):[],isC=p=>/기어 내려|연료 부족|정지|TERRAIN|플랩 과속/.test(p),hasC=cp.some(isC),hasW=cp.some(p=>!isC(p));CK.WM.material.color.setHex(hasW&&bl?0xff3b2a:0x3a0c08);CK.CM.material.color.setHex(hasC&&!hasW?0xffb020:0x3a2a06);CK.WG[0].material.opacity=hasW&&bl?.95:0;CK.WG[1].material.opacity=hasC&&!hasW?.7:0;
 const q=CKQ;
 {let tg=1;if(q>0){C.getWorldDirection(GV);const sd=Math.max(0,SUND.dot(GV)-.45),ds=cl(-(LK.p+.25)*2.2,-1,1),sk=[1,.6,.25][tod];tg=1+ds*.2*sk-sd*.35*sk*(q==2?1:.6)}CKEX+=(tg-CKEX)*Math.min(1,dt*(tg>CKEX?.9:1.8))}
 CK.EXT.forEach(m=>m.visible=q>0);CK.LCDM.forEach(m=>m.visible=false);
 if(fr%2==0){drawPFD3(KT.pfd.g);KT.pfd.t.needsUpdate=true;if(q>0&&(q==2||fr%4==0)){const g2=KT.pfd2.g;g2.setTransform(1,0,0,1,0,0);g2.drawImage(KT.pfd.c,0,0,1024,488);KT.pfd2.t.needsUpdate=true}}
 if(q>0&&fr%6==3&&(q==2||fr%12==3)){KT.nd2.g.setTransform(2,0,0,2,0,0);drawND(KT.nd2.g,512,340);KT.nd2.t.needsUpdate=true}
 if(q>0&&fr%12==1)drawMimic();if(fr%30==5)drawMCDU();
 if(OVD&&fr%6==5){try{ovhDyn()}catch(_){}}
 if(OAN&&fr%6==4){try{ckOan(OAN.g)}catch(_){}OAN.t.needsUpdate=true}
 if(STBY&&fr%6==2){ckStby(STBY.g);STBY.t.needsUpdate=true}
 if(fr%6==0){[KT.eic,KT.nd].forEach(o=>o.g.setTransform(2,0,0,2,0,0));KT.mcp.g.setTransform(3,0,0,3,0,0);drawEicas(KT.eic.g,512,340);KT.eic.t.needsUpdate=true;drawND(KT.nd.g,512,340);KT.nd.t.needsUpdate=true;drawMCP(KT.mcp.g);KT.mcp.t.needsUpdate=true}ckPower(dt)}

/* ===================== 콕핏 직접 조작 (레이캐스팅 + 호버 하이라이트) ===================== */
function ckHotInit(c){
 const HS=c.hs=[],PG=c.PG,G=c.G,OG=c.OG;
 const add=(par,x,y,z,w,h,label,fn,o)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(par===OG?w:Math.max(w,.066),par===OG?h*1.3:Math.max(h,.066)),new THREE.MeshBasicMaterial({color:0x38e8ff,transparent:true,opacity:0,side:THREE.DoubleSide,depthTest:false,depthWrite:false,toneMapped:false}));m.position.set(x,y,z);m.renderOrder=20;par.add(m);m.userData=Object.assign({label,fn,fl:0},o||{});HS.push(m);return m};
 c.BT.forEach(b=>{b.hs=add(PG,b.x,b.y,.025,.052,.05,b.l,CKA[b.k][0])});
 add(PG,.65,-.185,.02,.1,.14,'랜딩기어 (G)',gear);
 [['엔진 1 시동/정지',()=>engT(0)],['엔진 2 시동/정지',()=>engT(1)],['연료 시스템',fuelT]].forEach((a,i)=>add(PG,[-.13,0,.13][i],-.215,.02,.07,.12,a[0],a[1]));
 add(PG,-1.12,.19,.02,.075,.075,'MASTER WARNING — 누르면 점멸·경고음 정지',mwAck);
 add(PG,-1.04,.19,.02,.075,.075,'MASTER CAUTION — 누르면 점멸·경고음 정지',mwAck);
  {const X=px=>(px/1024-.5)*.88,Y=py=>.19+(.5-py/128)*.11,ad=(px,py,w,h,l,fn,o)=>{const m=add(PG,X(px),Y(py),.03,w,h,l,fn,o);m.geometry.dispose();m.geometry=new THREE.PlaneGeometry(w,h);return m};
  [['SPD 노브 (위 +5kt / 아래 −5kt)','s',5],['HDG 노브 (위 +5° / 아래 −5°)','h',5],['ALT 노브 (위 + / 아래 −, 100·1000ft)','a',100],['V/S 노브 (위 +100 / 아래 −100 fpm)','v',100]].forEach((a,i)=>ad([178,378,578,778][i],64,.046,.07,a[0],up=>{const d=a[1]=='a'?(fcu1k?1000:100):a[2];if(c.FK&&c.FK[i])c.FK[i].rotation.z+=up?-.4:.4;apAdj(a[1],up?d:-d)},{split:1}));
  [['SPD 푸시: 현재 속도 유지','s',82],['HDG 푸시: 현재 방향 유지','h',282],['ALT 푸시: 현재 고도 고정','a',482],['V/S 푸시: V/S 0','v',682]].forEach(a=>ad(a[2],68,.117,.052,a[0],()=>fcuPush(a[1])));
  ad(485,114,.075,.018,'ALT 단위 100 ↔ 1000 ft',()=>{fcu1k^=1;toast('ALT 노브 단위 '+(fcu1k?1000:100)+' ft')});
  [['LNAV · 경로 자동 추적 (켜기/끄기)',apNavT],['AP1',()=>fcuAP(1)],['AP2',()=>fcuAP(2)],['A/THR 자동스로틀',fcuAthr],['EXPED 급상승/하강',fcuExp],['APPR · ILS 자동착륙',appr]].forEach((a,i)=>ad(818+(i%3)*66+29,12+Math.floor(i/3)*58+25,.05,.043,a[0],a[1]))}
 add(G,-.14,-.64,-.12,.09,.2,'플랩 (V)',flap);
 add(G,.14,-.64,-.12,.09,.2,'에어브레이크 — 위쪽 클릭 +1단 / 아래쪽 클릭 −1단 (Z 순환 · Y 1단 접기)',up=>splStep(up?1:-1),{split:1});
 for(const s of[-1,1]){add(G,s*.05,-.6,-.12,.07,.42,'스로틀 — 위로 밀기 / 아래로 당기기',null,{drag:1});add(G,s*.21,-.65,-.2,.1,.28,'트림 휠 — 위/아래 드래그',null,{drag:2})}
 if(c.PDK)c.PDK.forEach((p,k)=>{const h=add(G,p.userData.rp.x,p.userData.rp.y,p.userData.rp.z,.24*p.userData.sc,.18*p.userData.sc,'패드 꺼내기 — 비행 예약·탑승권',()=>padOut(k));h.quaternion.copy(p.userData.rq)});
 if(c.MC)mcduHot(c,add);
 const ow=1.9,oh=.475,ov=(px0,py0,w,h,label,fn)=>add(OG,((px0+w/2)/1024-.5)*ow,(.5-(py0+h/2)/256)*oh,.004,w/1024*ow,h/256*oh,label,fn);
 OVI.forEach(it=>ov(it.x,it.y,it.w,it.h,'오버헤드: '+it.label,it.fn))}
const PWR={on:0,t:0,ok:0,bt:-1};
function drawBoot(b,t){const g=b.g,gd=st.gt?1:0,L=[['ADIRS ALIGN',1],['FADEC A/B',!st.cut[0]||!st.cut[1]||1],['GEAR DN LOCKED',gd],['FUEL '+Math.round(st.fuel)+' KG',st.fuel>500],['PARK BRK '+(st.brake?'SET':'REL'),1]];
 g.fillStyle='#020304';g.fillRect(0,0,256,128);g.textAlign='left';g.font='bold 11px monospace';g.fillStyle='#2cff7a';g.fillText('SELF TEST',10,16);
 L.forEach((l,i)=>{const k=t-1-i*.7;if(k>0){const ok=k>.5;g.fillStyle=!ok?'#ffb020':l[1]?'#2cff7a':'#ff5a4a';g.fillText(l[0]+(!ok?' ...':l[1]?'  OK':'  CHECK'),10,38+i*15)}});
 g.strokeStyle='#59636b';g.lineWidth=1;g.strokeRect(10,112,236,8);g.fillStyle='#3dc0ff';g.fillRect(11,113,234*Math.min(1,Math.max(0,(t-.8)/4.4)),6);b.t.needsUpdate=true}
function pwrTick(dt){if(!st)return;const pw=!!(bat()||gpuOk()||!st.cut[0]||!st.cut[1]);
 if(pw&&!PWR.on){PWR.on=1;PWR.t=0;PWR.bt=-1}else if(!pw)PWR.on=0;if(PWR.on)PWR.t+=dt;
 const was=PWR.ok;PWR.ok=PWR.on&&PWR.t>=5.4?1:0;if(PWR.ok&&!was&&cm!=1&&!st.air&&!st.dead)toast('콕핏 부팅 완료 — SELF TEST OK','g')}
function ckPower(dt){const c=CK;if(!c||!c.PWO)return;const boot=PWR.on&&!PWR.ok&&PWR.t>.8;
 if(boot){const f=Math.floor(PWR.t*12);if(f!=PWR.bt){PWR.bt=f;drawBoot(c.PWB,PWR.t)}}
 c.PWO.forEach(m=>{m.visible=!PWR.ok;const mt=m.material,w=boot?c.PWB.t:null;if(mt.map!==w){mt.map=w;mt.color.setHex(w?0xffffff:0x020304);mt.needsUpdate=true}});
 if(!PWR.ok){c.GLW.forEach(m=>m.opacity=0);c.GL.forEach(m=>m.material.color.setHex(0x0b100d));c.ES.forEach(e=>e.lamp.material.color.setHex(0x1a0a08));c.WM.material.color.setHex(0x3a0c08);c.CM.material.color.setHex(0x3a2a06);c.WG.forEach(m=>m.material.opacity=0)}}
function ckHotTick(dt){const c=CK;if(!c||!c.hs)return;for(const m of c.hs){const u=m.userData;u.fl=Math.max(0,u.fl-dt*3);const t=Math.max((m===ckHov?.32:0)+u.fl*.55,u.gd?.3+.4*(.5+.5*Math.sin(performance.now()/170)):0);m.material.color.setHex(u.gd?0xffe14a:0x38e8ff);m.material.opacity+=(t-m.material.opacity)*Math.min(1,dt*18)}}
const RC=new THREE.Raycaster(),RV=new THREE.Vector2();let ckHov=null,ckDrag=null;
const ckTip=document.createElement('div');ckTip.style.cssText='position:fixed;z-index:30;pointer-events:none;padding:3px 8px;border-radius:6px;background:rgba(8,18,26,.92);border:1px solid #38e8ff;color:#bdf4ff;font:700 12px system-ui;display:none;white-space:nowrap';document.body.appendChild(ckTip);
function ckPick(e){if(!CK||!CK.hs||cm!=1||st.dead||!CK.G.visible)return null;const r=cv.getBoundingClientRect();RV.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);RC.setFromCamera(RV,C);return RC.intersectObjects(CK.hs,false)[0]||null}
function ckTipSet(e,h){ckHov=h?h.object:null;cv.style.cursor=h?'pointer':'';if(h){ckTip.textContent=h.object.userData.label;ckTip.style.display='block';ckTip.style.left=Math.max(4,Math.min(innerWidth-ckTip.offsetWidth-6,e.clientX+14))+'px';ckTip.style.top=(e.clientY+16)+'px'}else ckTip.style.display='none'}
addEventListener('pointermove',e=>{
 if(ckDrag){if(ckDrag.id!==e.pointerId)return;if(ckDrag.k==2)st.trim=cl(ckDrag.t-(e.clientY-ckDrag.y)*.0025,-.4,.4);else st.thr=cl(ckDrag.t-(e.clientY-ckDrag.y)*.008,0,1);e.stopImmediatePropagation();return}
 if(e.target!==cv||e.pointerType!='mouse')return;
 if(cm!=1){if(ckHov)ckTipSet(e,null);return}
 ckTipSet(e,ckPick(e))},true);
addEventListener('pointerdown',e=>{
 if(e.target!==cv||(e.pointerType=='mouse'&&e.button!==0))return;
 const h=ckPick(e);if(!h)return;
 const o=h.object,u=o.userData;
 if(!u.drag){CKTP={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),o,up:u.split?o.worldToLocal(h.point.clone()).y>0:null};return}
 e.stopImmediatePropagation();e.preventDefault();try{snd.init()}catch(_){}
 u.fl=1;
 if(e.pointerType!='mouse')ckTipSet(e,h);
 if(u.drag){THT=null;ckDrag={id:e.pointerId,y:e.clientY,t:u.drag==2?st.trim:st.thr,k:u.drag};try{cv.setPointerCapture(e.pointerId)}catch(_){}return}
},true);
let CKTP=null;const ckUp=e=>{if(CKTP&&CKTP.id===e.pointerId){const p=CKTP;CKTP=null;if(e.type=='pointerup'&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<10&&performance.now()-p.t<600){const h=ckPick(e);if(h&&h.object===p.o){try{snd.init()}catch(_){}const u=p.o.userData;u.fl=1;if(u.split)u.fn(p.up);else u.fn()}}}if(ckDrag&&ckDrag.id===e.pointerId)ckDrag=null;if(e.pointerType!='mouse')setTimeout(()=>ckTipSet(e,null),700)};
addEventListener('pointerup',ckUp,true);addEventListener('pointercancel',ckUp,true);


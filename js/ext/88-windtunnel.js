/* 풍동: 격자 볼츠만(LBM, D2Q9) 2D 전산유체해석 + 시각화.
   - 측면/평면: 기체 미리보기 모델을 직교 투영해 얻은 실루엣(acHook.sil)을 장애물로 흐름을 푼다.
   - 날개 단면: 편집한 날개 형상(코드·두께·테이퍼)에서 익형(NACA 0012 계열)을 만들어 받음각별 양력/항력을 푼다.
   - 동체 형상 항력 보정: 기수/꼬리 모양만 분리한 동체 측면 프로파일을 현재/기준으로 풀어 Cd 비로 fk 를 만든다.
   해석은 낮은 레이놀즈수(수백~천 단위)의 2D라 절대값은 실기체와 다르다 → 형상 비교용. 솔버는 워커에서 돌린다(없으면 메인 스레드).
   window.WT 로 노출: init(stage) / setView / setOpt / refresh / fuseFk / on(cb) / show */
(function(){'use strict';
function makeLBM(){
 const E=[[0,0],[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]],Wt=[4/9,1/9,1/9,1/9,1/9,1/36,1/36,1/36,1/36],OP=[0,3,4,1,2,7,8,5,6];
 let nx=0,ny=0,N=0,f,g,solid,u0=.12,om=1/.56,ux,uy,rho,step=0,fxA=0,fyA=0,off=[];
 const eq=(i,r,u,v)=>{const eu=E[i][0]*u+E[i][1]*v;return Wt[i]*r*(1+3*eu+4.5*eu*eu-1.5*(u*u+v*v))};
 function init(o){nx=o.nx;ny=o.ny;N=nx*ny;solid=o.mask;u0=o.u0;om=1/o.tau;f=new Float32Array(9*N);g=new Float32Array(9*N);ux=new Float32Array(N);uy=new Float32Array(N);rho=new Float32Array(N);
  off=E.map(e=>e[1]*nx+e[0]);step=0;fxA=0;fyA=0;
  for(let k=0;k<N;k++)for(let i=0;i<9;i++)f[i*N+k]=solid[k]?Wt[i]:eq(i,1,u0,0);ux.fill(u0);rho.fill(1)}
 function stepOnce(){
  for(let k=0;k<N;k++){if(solid[k])continue;
   let r=0,u=0,v=0;for(let i=0;i<9;i++){const q=f[i*N+k];r+=q;u+=q*E[i][0];v+=q*E[i][1]}
   u/=r;v/=r;rho[k]=r;ux[k]=u;uy[k]=v;const uu=1.5*(u*u+v*v);
   for(let i=0;i<9;i++){const eu=E[i][0]*u+E[i][1]*v,q=i*N+k;f[q]+=om*(Wt[i]*r*(1+3*eu+4.5*eu*eu-uu)-f[q])}}
  let Fx=0,Fy=0;
  for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){const k=y*nx+x;if(solid[k])continue;
   for(let i=0;i<9;i++){const sk=k-off[i];if(solid[sk]){const j=OP[i],q=f[j*N+k];g[i*N+k]=q;Fx-=2*E[i][0]*q;Fy-=2*E[i][1]*q}else g[i*N+k]=f[i*N+sk]}}
  for(let y=0;y<ny;y++){const a=y*nx,b=a+nx-1,c=b-1;for(let i=0;i<9;i++){g[i*N+a]=eq(i,1,u0,0);g[i*N+b]=g[i*N+c]}}
  for(let x=0;x<nx;x++){const a=x,b=(ny-1)*nx+x;for(let i=0;i<9;i++){if(!solid[a])g[i*N+a]=eq(i,1,u0,0);if(!solid[b])g[i*N+b]=eq(i,1,u0,0)}}
  const t=f;f=g;g=t;step++;const al=step<50?1/step:1/250;fxA+=(Fx-fxA)*al;fyA+=(Fy-fyA)*al}
 const out=()=>({step,fx:fxA,fy:fyA,ux:ux.slice(),uy:uy.slice(),rho:rho.slice()});
 return{init,step:stepOnce,out,get n(){return step}}}
const LBM_SRC='('+makeLBM.toString()+')';
const WSRC="const S="+LBM_SRC+"();let run=0,last=0;onmessage=e=>{const m=e.data;if(m.t==='init'){S.init(m);run=1;last=0;loop()}else if(m.t==='stop')run=0};"+
 "function loop(){if(!run)return;const t0=performance.now();let n=0;while(performance.now()-t0<12&&n<40){S.step();n++}const o=S.out();postMessage(o,[o.ux.buffer,o.uy.buffer,o.rho.buffer]);setTimeout(loop,0)}";
// ---- 솔버 실행기: 워커 우선, 실패하면 메인 스레드 ----
function Sim(cb){let w=null,loc=null,tm=0,alive=1;
 try{w=new Worker(URL.createObjectURL(new Blob([WSRC],{type:'text/javascript'})));w.onmessage=e=>{if(alive)cb(e.data)};w.onerror=()=>{w=null}}catch(e){w=null}
 this.init=o=>{this.stop();if(w){try{w.postMessage(Object.assign({t:'init'},o));return}catch(e){w=null}}
  loc=(new Function('return '+LBM_SRC))()();loc.init(o);const go=()=>{if(!loc)return;const t0=performance.now();while(performance.now()-t0<8)loc.step();cb(loc.out());tm=setTimeout(go,16)};go()};
 this.stop=()=>{clearTimeout(tm);loc=null;if(w)try{w.postMessage({t:'stop'})}catch(e){}};
 this.kill=()=>{alive=0;this.stop();if(w)try{w.terminate()}catch(e){}}}
// ---- 마스크 만들기 ----
const NX=240,NY=140,U0=.12,TAU=.56,HR=4;
const NACA=c=>5*(.2969*Math.sqrt(c)-.126*c-.3516*c*c+.2843*c*c*c-.1036*c*c*c*c);
function wingSec(spec,eta,aoa){ // 익형 단면: 코드/두께/받음각 → 마스크
 const WS=[[0,-1.45,2.5,.5],[2.4,-.67,2.55,.32],[8.8,1.42,2.45,.09]];
 if(spec.wtp!==1||spec.wth!==1)WS.forEach(r=>{const f=1+(spec.wtp-1)*r[0]/8.8;r[1]=r[2]-(r[2]-r[1])*f;r[3]*=spec.wth});
 const x=eta*8.8,k=x<2.4?0:1,a=WS[k],b=WS[k+1],t=(x-a[0])/(b[0]-a[0]),le=a[1]+(b[1]-a[1])*t,te=a[2]+(b[2]-a[2])*t,th=a[3]+(b[3]-a[3])*t,ch=te-le,tc=th/ch;
 const C=96,cx0=NX*.3,cy0=NY/2,ca=Math.cos(aoa),sa=-Math.sin(aoa),m=new Uint8Array(NX*NY);
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const dx=i+.5-cx0,dy=j+.5-cy0,xl=(dx*ca+dy*sa)/C+.25,yl=(-dx*sa+dy*ca)/C; // 4분의 1 코드 기준 회전(앞전이 위로)
  if(xl<=0||xl>=1)continue;if(Math.abs(yl)<=NACA(xl)*tc)m[j*NX+i]=1}
 const path=ctx=>{const ca2=Math.cos(aoa),sa2=Math.sin(aoa),pts=[];
  for(let q=0;q<=60;q++){const c=q/60,xr=(c-.25)*C,yr=NACA(c)*tc*C;pts.push([xr,yr])}for(let q=60;q>=0;q--){const c=q/60,xr=(c-.25)*C,yr=-NACA(c)*tc*C;pts.push([xr,yr])}
  ctx.beginPath();pts.forEach(([xr,yr],i)=>{const gx=cx0+xr*ca2+yr*sa2,gy=cy0-xr*sa2+yr*ca2,X=gx*HR,Y=(NY-gy)*HR;i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)});ctx.closePath();ctx.fillStyle='#cdd6de';ctx.fill()};
 return{mask:m,nx:NX,ny:NY,href:C,chord:ch,tc,eta,span:x,scale:C/ch,mode:'wing',path}}
function fuseProf(fn,tf,nx,ny){const P=fusPR({fn,tf}),L=nx*.72,s=L/21.4,m=new Uint8Array(nx*ny),x0=nx*.12;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const z=(i+.5-x0)/s-10.6;if(z<-10.6||z>10.8)continue;let q=1;while(q<P.length-1&&z>P[q][0])q++;const A=P[q-1],B=P[q],r=A[1]+(B[1]-A[1])*Math.max(0,Math.min(1,(z-A[0])/(B[0]-A[0])));
  if(Math.abs(j+.5-ny/2)<=r*s)m[j*nx+i]=1}
 return{mask:m,nx,ny,href:3*s}}
// ---- 색 지도 ----
const lut=(st)=>{const L=new Uint8Array(256*3);for(let i=0;i<256;i++){const v=i/255;let q=1;while(q<st.length-1&&v>st[q][0])q++;const a=st[q-1],b=st[q],t=Math.max(0,Math.min(1,(v-a[0])/(b[0]-a[0])));for(let c=0;c<3;c++)L[i*3+c]=a[1+c]+(b[1+c]-a[1+c])*t}return L};
const LUT_SP=lut([[0,8,20,70],[.25,25,90,190],[.5,90,190,225],[.62,235,242,248],[.72,250,215,100],[.86,238,110,45],[1,150,18,40]]);
const LUT_DV=lut([[0,40,110,255],[.35,20,60,140],[.5,10,22,34],[.65,150,50,50],[1,255,120,60]]);
const WT=window.WT={on:null,view:'side',field:'speed',streams:true,aoa:6,eta:.35,vis:false,res:null,run:0};
let stage,cv,cx,fc,fx_,fimg,mc,mx,trail,tx,sim=null,cur=null,frame=null,parts=null,raf=0,fkSim=[null,null],fkCache={},t0=0;
const emit=()=>{if(WT.on)try{WT.on(WT.res)}catch(e){}};
WT.init=st=>{if(cv)return;stage=st;cv=document.createElement('canvas');cv.id='awt';cx=cv.getContext('2d');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:none;border-radius:8px;background:#06101a';st.appendChild(cv);
 fc=document.createElement('canvas');fc.width=NX;fc.height=NY;fx_=fc.getContext('2d');fimg=fx_.createImageData(NX,NY);
 mc=document.createElement('canvas');mc.width=NX*HR;mc.height=NY*HR;mx=mc.getContext('2d');
 trail=document.createElement('canvas');tx=trail.getContext('2d')};
WT.show=on=>{WT.vis=!!on;if(!cv)return;cv.style.display=on?'block':'none';if(on){if(!raf)raf=requestAnimationFrame(loop);if(!sim||!cur)WT.refresh()}else{if(sim)sim.stop();cancelAnimationFrame(raf);raf=0}};
WT.setView=v=>{WT.view=v;WT.refresh()};
WT.setOpt=o=>{const rs=('aoa' in o&&o.aoa!==WT.aoa)||('eta' in o&&o.eta!==WT.eta);Object.assign(WT,o);if(rs&&WT.view==='wing')WT.refresh()};
function mkMask(){
 if(WT.view==='wing'){const t=WT.type&&WT.type();if(!t)return null;return wingSec(specOf(t),WT.eta,WT.aoa*Math.PI/180)}
 if(!window.acHook||!acHook.sil)return null;const r=acHook.sil(WT.view==='top'?'top':'side',NX*HR,NY*HR);if(!r)return null;
 const W2=NX*HR,m=new Uint8Array(NX*NY);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){let n=0;for(let b=0;b<HR;b++)for(let a=0;a<HR;a++)n+=r.mask[(j*HR+b)*W2+i*HR+a];m[j*NX+i]=n>HR*HR/2?1:0}
 return{mask:m,hi:r.mask,nx:NX,ny:NY,href:r.vh*r.s/HR,scale:r.s/HR,mode:WT.view,len:r.hh,wid:r.vh}}
WT.refresh=()=>{if(!cv||!WT.vis)return;const m=mkMask();if(!m)return;cur=m;frame=null;WT.res={view:WT.view,step:0,cd:0,cl:0,ready:0};
 if(!sim)sim=new Sim(d=>{frame=d;const m=cur;if(!m)return;const q=.5*U0*U0*m.href;WT.res={view:m.mode,step:d.step,cd:d.fx/q,cl:d.fy/q,ready:Math.min(1,d.step/3500),href:m.href,chord:m.chord,tc:m.tc,len:m.len,wid:m.wid,re:U0*m.href/((TAU-.5)/3)};emit()});
 sim.init({nx:m.nx,ny:m.ny,mask:m.mask.slice(),u0:U0,tau:TAU});
 parts=null;trail.width=cv.clientWidth*2||800;trail.height=cv.clientHeight*2||400;
 // 마스크 캔버스(기체 그림, 고해상도)
 mx.clearRect(0,0,mc.width,mc.height);
 if(m.hi){const W2=NX*HR,H2=NY*HR,im=mx.createImageData(W2,H2),d=im.data,hm=m.hi;for(let j=0;j<H2;j++){const o=(H2-1-j)*W2*4,q=j*W2;for(let i=0;i<W2;i++)if(hm[q+i]){const p=o+i*4;d[p]=205;d[p+1]=214;d[p+2]=222;d[p+3]=255}}mx.putImageData(im,0,0)}
 else if(m.path)m.path(mx)};
function spawn(p,m){p.x=Math.random()*3;p.y=1+Math.random()*(NY-2);p.a=0;p.px=p.x;p.py=p.y}
function loop(){raf=requestAnimationFrame(loop);if(!WT.vis||!cv||!cur||!frame)return;
 const W=cv.clientWidth,H=cv.clientHeight,dpr=Math.min(devicePixelRatio||1,2);if(W<8||H<8)return;
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);trail.width=cv.width;trail.height=cv.height}
 const sc=Math.min(cv.width/NX,cv.height/NY),ox=(cv.width-NX*sc)/2,oy=(cv.height-NY*sc)/2,d=frame,ux=d.ux,uy=d.uy,rho=d.rho,m=cur.mask,fld=WT.field;
 // 필드 색칠
 const px=fimg.data;
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i,p=((NY-1-j)*NX+i)*4;let r,g,b;
  if(m[k]){px[p]=14;px[p+1]=24;px[p+2]=34;px[p+3]=255;continue}
  if(fld==='speed'){const v=Math.hypot(ux[k],uy[k])/U0,q=Math.max(0,Math.min(255,(v/1.7*255)|0))*3;r=LUT_SP[q];g=LUT_SP[q+1];b=LUT_SP[q+2]}
  else if(fld==='vort'){let w=0;if(i>0&&i<NX-1&&j>0&&j<NY-1)w=(uy[k+1]-uy[k-1])-(ux[k+NX]-ux[k-NX]);const q=Math.max(0,Math.min(255,(128+w/U0*210)|0))*3;r=LUT_DV[q];g=LUT_DV[q+1];b=LUT_DV[q+2]}
  else{const pr=(rho[k]-1)*3/(U0*U0),q=Math.max(0,Math.min(255,(128+pr*55)|0))*3;r=LUT_DV[q];g=LUT_DV[q+1];b=LUT_DV[q+2]}
  px[p]=r;px[p+1]=g;px[p+2]=b;px[p+3]=255}
 fx_.putImageData(fimg,0,0);
 cx.fillStyle='#06101a';cx.fillRect(0,0,cv.width,cv.height);cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';
 cx.drawImage(fc,ox,oy,NX*sc,NY*sc);
 // 유선(입자 궤적)
 if(WT.streams){if(!parts){parts=[];for(let i=0;i<900;i++){const p={};spawn(p,cur);p.x=Math.random()*NX;parts.push(p)}}
  tx.globalCompositeOperation='destination-out';tx.fillStyle='rgba(0,0,0,.13)';tx.fillRect(0,0,trail.width,trail.height);tx.globalCompositeOperation='source-over';
  tx.strokeStyle='rgba(255,255,255,.55)';tx.lineWidth=Math.max(1,sc*.35);tx.beginPath();
  const dt=9;for(const p of parts){const i=p.x|0,j=p.y|0;if(i<0||i>=NX-1||j<0||j>=NY-1||m[j*NX+i]||p.a>260){spawn(p,cur);continue}
   const fxp=p.x-i,fyp=p.y-j,k=j*NX+i,u=(ux[k]*(1-fxp)+ux[k+1]*fxp)*(1-fyp)+(ux[k+NX]*(1-fxp)+ux[k+NX+1]*fxp)*fyp,v=(uy[k]*(1-fxp)+uy[k+1]*fxp)*(1-fyp)+(uy[k+NX]*(1-fxp)+uy[k+NX+1]*fxp)*fyp;
   const nx_=p.x+u*dt,ny_=p.y+v*dt;tx.moveTo(ox+p.x*sc,oy+(NY-p.y)*sc);tx.lineTo(ox+nx_*sc,oy+(NY-ny_)*sc);p.x=nx_;p.y=ny_;p.a++}
  tx.stroke();cx.drawImage(trail,0,0)}
 // 기체 실루엣
 cx.drawImage(mc,ox,oy,NX*sc,NY*sc);
 cx.fillStyle='rgba(255,255,255,.75)';cx.font='600 '+Math.round(11*dpr)+'px system-ui,sans-serif';cx.fillText('→ 바람 ('+(fld==='speed'?'색: 속도':fld==='vort'?'색: 와도':'색: 압력')+')',ox+8*dpr,oy+16*dpr);
 // 범례
 const lg=LUT_SP,bw=(fld==='speed'?120:200)*dpr,bh=8*dpr,bx=ox+NX*sc-bw-10*dpr,by=oy+NY*sc-bh-22*dpr;
 if(fld==='speed'){for(let i=0;i<bw;i++){const q=((i/bw)*255|0)*3;cx.fillStyle='rgb('+lg[q]+','+lg[q+1]+','+lg[q+2]+')';cx.fillRect(bx+i,by,1,bh)}cx.fillStyle='#cfe6f5';cx.fillText('0',bx,by+bh+12*dpr);cx.fillText('1.7 U',bx+bw-26*dpr,by+bh+12*dpr)}
 else{const ld=LUT_DV;for(let i=0;i<bw;i++){const q=((i/bw)*255|0)*3;cx.fillStyle='rgb('+ld[q]+','+ld[q+1]+','+ld[q+2]+')';cx.fillRect(bx+i,by,1,bh)}cx.fillStyle='#cfe6f5';
  const lo=fld==='vort'?'시계 회전':'저압',hi=fld==='vort'?'반시계 회전':'고압';cx.fillText(lo,bx,by+bh+12*dpr);const tw=cx.measureText(hi).width;cx.fillText(hi,bx+bw-tw,by+bh+12*dpr)}}
// ---- 동체 형상 항력 보정(fk) ----
const FK_STEPS=4200;
function fuseRun(fn,tf,done,prog){const key=fn.toFixed(3)+'/'+tf.toFixed(3);if(fkCache[key]!=null)return done(fkCache[key]);
 const nx=224,ny=80,pr=fuseProf(fn,tf,nx,ny),s=new Sim(d=>{const q=.5*U0*U0*pr.href;if(prog)prog(Math.min(1,d.step/FK_STEPS));if(d.step>=FK_STEPS){s.kill();fkCache[key]=d.fx/q;done(fkCache[key])}});
 s.init({nx,ny,mask:pr.mask.slice(),u0:U0,tau:TAU});return s}
WT.fuseFk=(spec,cb,prog)=>{ // cb(fk, cdCur, cdRef)
 fkSim.forEach(s=>s&&s.kill());fkSim=[null,null];let a=null,b=null,pa=0,pb=0;const fin=()=>{if(a==null||b==null)return;const fk=Math.max(.75,Math.min(1.4,a/b));cb(fk,a,b)},pp=()=>prog&&prog((pa+pb)/2);
 if(spec.fn===1&&spec.tf===1){return cb(1,null,null)}
 fkSim[0]=fuseRun(spec.fn,spec.tf,v=>{a=v;fin()},p=>{pa=p;pp()});if(a!=null)pa=1;
 fkSim[1]=fuseRun(1,1,v=>{b=v;fin()},p=>{pb=p;pp()});if(b!=null)pb=1}
})();

/* ===================== 조작 ===================== */
function gear(){if(st.dead||st.ej)return;if(st.gt&&!st.air)return toast('지상에서는 기어를 올릴 수 없다','w');st.gt^=1;snd.gear();toast(st.gt?'기어 내림':'기어 올림')}

// ===== 엔진 디테일 헬퍼: 그을음 텍스처 / 비틀린 팬 블레이드 / 쉐브론 노즐 / 모션블러 원판 =====
let SOOT=null;
function sootTex(){if(SOOT)return SOOT;
 const mk=(w,h,f,srgb)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.anisotropy=MAXA;if(srgb)t.encoding=THREE.sRGBEncoding;return t},R=Math.random;
 // y=0(위) 이 배기 후방. 후방일수록 검게, 끝단은 열변색(갈색)
 const alb=mk(256,256,(g,w,h)=>{g.fillStyle='#3a3f45';g.fillRect(0,0,w,h);
  let gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(8,8,9,.92)');gr.addColorStop(.45,'rgba(14,14,15,.42)');gr.addColorStop(1,'rgba(14,14,15,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let i=0;i<150;i++){const x=R()*w,lw=1+R()*6,len=h*(.25+R()*.7),sg=g.createLinearGradient(0,0,0,len);sg.addColorStop(0,'rgba(0,0,0,'+(.25+R()*.35)+')');sg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sg;g.fillRect(x,0,lw,len);g.fillRect(x-w,0,lw,len)}
  gr=g.createLinearGradient(0,0,0,h*.16);gr.addColorStop(0,'rgba(120,78,42,.34)');gr.addColorStop(1,'rgba(120,78,42,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)},true);
 // 나셀 후방 얼룩 데칼 (알파맵: 밝을수록 진한 그을음)
 const am=mk(256,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);
  let gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#4a4a4a');gr.addColorStop(.55,'#000');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let i=0;i<170;i++){const x=R()*w,lw=1+R()*9,len=h*(.15+R()*.8),v=70+R()*150|0,sg=g.createLinearGradient(0,0,0,len);sg.addColorStop(0,'rgb('+v+','+v+','+v+')');sg.addColorStop(1,'#000');g.fillStyle=sg;g.fillRect(x,0,lw,len);g.fillRect(x-w,0,lw,len)}},false);
 // 회전 모션블러 원판: 허브는 비우고 중간 반경이 가장 진한 방사형 줄무늬
 const bl=mk(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);const c=w/2,gr=g.createRadialGradient(c,c,w*.1,c,c,c);gr.addColorStop(0,'rgba(150,160,170,0)');gr.addColorStop(.22,'rgba(130,140,150,.5)');gr.addColorStop(.7,'rgba(95,105,115,.62)');gr.addColorStop(1,'rgba(80,90,100,.18)');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.translate(c,c);for(let i=0;i<70;i++){g.rotate(R()*6.283);g.fillStyle='rgba('+(R()<.5?'255,255,255':'0,0,0')+','+(.05+R()*.12)+')';g.fillRect(w*.1,-1-R()*2,c*(.5+R()*.5),1+R()*3)}},true);
 return SOOT={alb,am,bl}}
// 비틀린 팬 블레이드: 허브(스태거 큼)→팁(작음), 코드 폭 변화, 후퇴 스윕, 렌즈형 단면
function fanBladeGeo(){const R0=.14,R1=.597,N=8,pos=[],ix=[];
 for(let i=0;i<N;i++){const u=i/(N-1),r=R0+(R1-R0)*u,th=1.05-.68*Math.pow(u,.8),c=.08+.075*Math.sin(u*Math.PI*.8),t=.016*(1-.55*u),sx=.07*u*u,dx=Math.cos(th),dz=Math.sin(th),nx=-dz,nz=dx;
  const C=[[sx-dx*c/2,-dz*c/2],[sx-dx*c*.15+nx*t,-dz*c*.15+nz*t],[sx+dx*c/2,dz*c/2],[sx-dx*c*.15-nx*t,-dz*c*.15-nz*t]];
  for(let sd=0;sd<4;sd++){const a=C[sd],b=C[(sd+1)%4],k=(sd*N+i)*2;pos[k*3]=a[0];pos[k*3+1]=r;pos[k*3+2]=a[1];pos[k*3+3]=b[0];pos[k*3+4]=r;pos[k*3+5]=b[1]}}
 for(let sd=0;sd<4;sd++)for(let i=0;i<N-1;i++){const a=(sd*N+i)*2,c=(sd*N+i+1)*2;ix.push(a,a+1,c,a+1,c+1,c)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return g}
// 쉐브론(톱니) 노즐: 노즐 끝단에서 뒤로 뻗는 삼각 톱니, 안쪽으로 기울고 홀짝 교차
function chevRing(r,z0,n,len,sl,tl,m){const v=[],uv=[],T=Math.PI*2,P=(a,rr,z)=>[Math.cos(a)*rr,Math.sin(a)*rr,z];
 for(let i=0;i<n;i++){const a0=i/n*T,a1=(i+1)/n*T,am=(a0+a1)/2,rt=r-len*sl-tl*(i%2?1:.55);v.push(...P(a0,r,z0),...P(a1,r,z0),...P(am,rt,z0+len));uv.push(a0/T,.9,a1/T,.9,am/T,1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return mesh(g,m)}

// ===== 창문·도장·랜딩기어 디테일 헬퍼 =====
const GEAR_RATE=.11; // 기어 전개/수납 속도: 1/초 단위 (0.11 ≈ 9초, 실제 여객기 8~12초). 더 느리게=값↓
const WIPER={on:0,ph:0,a:0};
function wpSet(m){if(m&&!elec()){toast('전원 없음 — BAT 1·2를 켜세요','w');return}WPM=m;WIPER.on=m?1:0;toast('와이퍼 '+WPN[m],m?'g':'')}
function wiperT(){wpSet(WPM?0:1)}
// 객실 창 야간 조명 편차: 창마다 aWl(0~1) 로 블라인드/TV 푸른빛/독서등/밝기·색 차이를 만든다 (야간 emissive 일 때만 적용)
const PXB={value:0},PXN={value:0},PXE={value:1};
const WINSH=sh=>{sh.uniforms.uT=TU;sh.uniforms.uB=PXB;sh.uniforms.uBn=PXN;sh.uniforms.uPw=PXE;
 sh.uniforms.uWO=WMAXU;if(!WEM.value)WEM.value=new THREE.Vector3(1,1,1);sh.uniforms.uWP=WOPU;sh.uniforms.uOpen=WOT;sh.uniforms.uEM=WEM;sh.vertexShader='attribute float aWl;attribute float aWz;varying float vWl,vWz;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWl=aWl;vWz=aWz;');
 sh.fragmentShader='#if defined(USE_MAP)&&!defined(USE_UV)\n#define vUv vMapUv\n#endif\nvarying float vWl,vWz;uniform float uT,uWO,uWP,uB,uBn,uPw;uniform sampler2D uOpen;uniform vec3 uEM;\n'+sh.fragmentShader.replace('#include <map_fragment>',`float wop=clamp((uWP*1.25-vWz)/.25,0.,1.);wop=wop*wop*(3.-2.*wop);
#ifdef USE_MAP
{vec4 sd=(texture2D(map,vUv)),so=(texture2D(uOpen,vUv));vec4 wc=mix(sd,so,wop);
float h1=fract(vWl*53.71),seat=uB*step(fract(vWl*29.17),uBn);
if(seat>0.){float per=3.+5.*h1,tt=uT/per+h1*17.,k=floor(tt),m=smoothstep(0.,1.1/per,fract(tt));
float a0=fract(sin((k-1.)*12.99+vWl*78.23)*43758.5),a1=fract(sin(k*12.99+vWl*78.23)*43758.5);
float sh0=a0<.45?0.:a0<.7?.42:.86,sh1=a1<.45?0.:a1<.7?.42:.86,hh=mix(sh0,sh1,m),y=1.-vUv.y;
float inW=step(length(max(abs(vUv-.5)-vec2(.12),0.)),.31);
vec4 pc=so;if(y<hh&&inW>.5)pc.rgb=y>hh-.05?vec3(.27,.24,.18):vec3(.76,.71,.59)*(.88+.12*step(.25,fract(y*28.)));
wc=mix(wc,pc,seat);}
diffuseColor*=wc;}
#endif`).replace('#include <emissivemap_fragment>',`{vec4 ec=texture2D(emissiveMap,vUv);ec.rgb=(ec).rgb;vec3 eo=(texture2D(uOpen,vUv)).rgb;totalEmissiveRadiance*=mix(ec.rgb,eo,wop);}
{float night=step(.5,emissive.r),w=vWl,id=fract(w*97.13);vec3 f;
 if(w<.16)f=vec3(.07,.06,.05);
 else if(w<.27)f=vec3(.38,.62,1.25)*(.65+.35*sin(uT*8.+w*500.)*sin(uT*2.7+w*130.));
 else if(w<.36)f=vec3(.28,.24,.2)*(.8+.4*id);
 else f=mix(vec3(.82,.72,.55),vec3(1.2,1.05,.8),id)*(.7+.6*fract(w*31.7));
 f=mix(f,vec3(1.25,1.1,.86),max(uWO,wop));
 totalEmissiveRadiance*=mix(vec3(1.),f,night)*mix(vec3(1.),uEM,wop);
float h2=fract(vWl*41.3),seat2=uB*step(fract(vWl*29.17),uBn)*uPw;
if(seat2>0.){float per2=2.5+6.*h2,k2=floor(uT/per2+h2*31.),on=step(.5,fract(sin(k2*39.35+vWl*11.7)*24634.6));
if(night>.5)totalEmissiveRadiance=mix(totalEmissiveRadiance,emissive*(on>.5?vec3(1.35,1.1,.72):vec3(.08,.07,.07)),seat2);
else totalEmissiveRadiance+=vec3(.55,.4,.17)*on*seat2;}}`)};
// 원통형 표면에 밀착하는 데칼 메쉬 (z=축, a=위쪽에서 잰 각도, sd=좌우)
function wrapG(rf,z0,z1,a0,a1,sd,m){const NU=10,NV=8,v=[],uv=[],ix=[];
 for(let i=0;i<=NU;i++)for(let j=0;j<=NV;j++){const z=z0+(z1-z0)*i/NU,a=a0+(a1-a0)*j/NV,r=rf(z);v.push(sd*r*Math.sin(a),r*Math.cos(a),z);uv.push(sd>0?(z1-z)/(z1-z0):(z-z0)/(z1-z0),(a1-a)/(a1-a0))}
 for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*(NV+1)+j,b=a+NV+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(g,m)}
function textTex(t,col,w,h,fs){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=col;g.font='bold '+fs+'px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+fs*.04,w-16);const x=new THREE.CanvasTexture(c);x.encoding=THREE.sRGBEncoding;x.anisotropy=MAXA;return x}
function emblemTex(n,col,acc){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 g.lineWidth=14;g.strokeStyle=col;g.beginPath();g.arc(128,128,108,0,7);g.stroke();
 g.strokeStyle=acc;g.lineWidth=12;g.beginPath();g.arc(128,128,86,2.6,5.9);g.stroke();
 g.fillStyle=col;g.font='italic 900 118px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText((n||'S')[0],128,134);
 g.fillStyle=acc;g.beginPath();g.moveTo(40,176);g.quadraticCurveTo(128,128,222,92);g.quadraticCurveTo(140,160,70,196);g.fill();
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXA;return t}
// 휠웰 내부: 아연크로메이트 도색 + 프레임 리브 + 유압 배관, 가장자리는 어두운 도어 틈
function wellTex(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 g.fillStyle='#0b0d0f';g.fillRect(0,0,256,256);
 const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#a3ac55');gr.addColorStop(1,'#7f8a3b');g.fillStyle=gr;g.fillRect(12,12,232,232);
 for(let i=1;i<6;i++){const x=12+i*232/6;g.strokeStyle='rgba(30,36,12,.55)';g.lineWidth=4;g.beginPath();g.moveTo(x,12);g.lineTo(x,244);g.stroke();g.strokeStyle='rgba(200,208,120,.5)';g.lineWidth=2;g.beginPath();g.moveTo(x+2,12);g.lineTo(x+2,244);g.stroke()}
 g.strokeStyle='rgba(30,36,12,.45)';g.lineWidth=3;for(let i=1;i<4;i++){g.beginPath();g.moveTo(12,12+i*58);g.lineTo(244,12+i*58);g.stroke()}
 g.strokeStyle='#c4c9ce';g.lineWidth=5;g.beginPath();g.moveTo(40,12);g.bezierCurveTo(60,100,150,120,190,244);g.stroke();
 g.strokeStyle='#15171a';g.lineWidth=7;g.beginPath();g.moveTo(90,12);g.bezierCurveTo(100,90,70,170,120,244);g.stroke();
 const vg=g.createRadialGradient(128,128,40,128,128,150);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=vg;g.fillRect(0,0,256,256);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXA;return t}
// 타이어 연기: 메인 휠 접지점에서 방출
function tireSmoke(n,sc){if(!gearG||!gearG.userData.wh||!mdl)return;const wh=gearG.userData.wh,q=new V3(),v=new V3();
 for(let k=0;k<n;k++){const w=wh[2+((Math.random()*4)|0)];if(!w)continue;w.getWorldPosition(q);q.y-=.4*mdl.scale.y;v.copy(st.v).multiplyScalar(.45).add(new V3(rnd(-1.5,1.5),rnd(.3,1.6),rnd(-1.5,1.5)));em(q,v,rnd(1.4,2.8),rnd(3,6)*sc,0)}}

// 날개 곡선 휨: 정점마다 (날개 좌표 x/8.8)^2 가중치와 변위 방향을 attribute 로 구워 두고, uWB(끝단 상승량) 하나로 구부린다
function wingBend(w){w.updateMatrixWorld(true);const rid=[],skip=new Set(),SPAN=8.8;
 for(const c of w.children){if(c.isLight||(c.isMesh&&c.children.length)||c.isSprite){rid.push({o:c,y:c.position.y,x:Math.abs(c.position.x)});c.traverse(o=>skip.add(o))}}
 w.traverse(m=>{if(m===w||!m.isMesh||skip.has(m)||!m.geometry||!m.geometry.attributes.position)return;
  const M=new THREE.Matrix4();let o=m;while(o&&o!==w){o.updateMatrix();M.premultiply(o.matrix);o=o.parent}
  const inv=new THREE.Matrix3().setFromMatrix4(M).invert(),dir=new V3(0,1,0).applyMatrix3(inv);
  const g=m.geometry.attributes.aBd?m.geometry.clone():m.geometry;m.geometry=g;
  const pa=g.attributes.position,n=pa.count,a=new Float32Array(n*3),v=new V3();
  for(let i=0;i<n;i++){v.fromBufferAttribute(pa,i).applyMatrix4(M);const t=Math.pow(Math.max(0,Math.min(v.x/SPAN,1.2)),2);a[i*3]=dir.x*t;a[i*3+1]=dir.y*t;a[i*3+2]=dir.z*t}
  g.setAttribute('aBd',new THREE.BufferAttribute(a,3));
  if(m.material&&m.material.isMeshStandardMaterial){const mt=m.material.clone();mt.onBeforeCompile=sh=>{sh.uniforms.uWB=WBEND;sh.vertexShader='attribute vec3 aBd;uniform float uWB;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=aBd*uWB;')};m.material=mt}});
 w.userData.rid=rid}
function gearAnim(dt){
 // 하중배수(양력/중량)만으로 구동: 저역필터 → 2차 스프링-댐퍼 → 끝단 상승량 A (곡선 휨)
 const h=Math.min(dt,.05);st.gF=(st.gF||0)+((st.dead?0:st.gT||0)-(st.gF||0))*Math.min(1,dt*2.5);
 const k=90,c=8;st.gv+=((st.gF-st.gl)*k-st.gv*c)*h;st.gl+=st.gv*h;st.gl=cl(st.gl,-1.8,4.5);
 const g=st.gl,gc=cl(g,0,1),droop=-(.05+.09*cl(st.fuel/FMAX,0,1));
 // 끝단 상승량(반날개폭 8.8 기준): 1G 약 3%, 최대 하중(4G 전후)에서도 약 10% 정도만 휜다
 const A=droop+(.26-droop)*gc+.2*cl(g-1,0,3)+.06*Math.min(0,g);
 WBEND.value=A;
 for(const w of wingG){w.rotation.z+=(w.scale.x*.08-w.rotation.z)*Math.min(1,dt*14);const rd=w.userData.rid;if(rd)for(const r of rd){const t=Math.pow(Math.min(r.x/8.8,1.2),2);r.o.position.y=r.y+A*t}}
 for(const e of engO){if(e.g.parent===mdl&&e.by!==undefined)e.g.position.y=e.by+A*Math.pow(e.bx/8.8,2)}
 {const gu=gearG.userData,rr=1-cl(st.gd,0,1),sm=x=>{x=cl(x,0,1);return x*x*(3-2*x)},op=sm(rr/.16)*(1-sm((rr-.84)/.16)),spd=st.v.length(),wi=WIPER;
  if(gu.doors)for(const d of gu.doors)d.g.rotation.z=d.sd*op*d.mx;
  if(!st.air&&!st.dead&&st.brake&&spd>3)st.bh=cl((st.bh||0)+spd*dt*.004,0,1);st.bh=cl((st.bh||0)-(st.bh||0)*dt*.03,0,1);
  if(gu.rot)gu.rot.emissiveIntensity=(st.bh||0)*1.8;
  if(!elec()&&wi.on){wi.on=0;WPM=0;toast('전원 없음 — 와이퍼 정지','w')}
  if(elec()){wi.ph+=dt*(wi.on?(WPM==2?4.2:2.6):0);wi.a+=((wi.on?.5-.5*Math.cos(wi.ph):0)-wi.a)*Math.min(1,dt*(wi.on?30:5))}
  const wp=fus&&fus.userData.wip;if(wp)for(const q of wp)q.quaternion.setFromAxisAngle(q.userData.ax,q.userData.sg*wi.a*1.15);
  if(!st.air&&!st.dead&&st.brake&&spd>35&&Math.random()<dt*6*cl((spd-35)/60,0,1))tireSmoke(1,.5)}
 const u=gearG.userData,r=1-cl(st.gd,0,1),sm0=x=>{x=cl(x,0,1);return x*x*(3-2*x)},gp=sm0((r-.16)/.68);if(!u.rg)return;for(const q of u.rg){if(q.main){q.g.rotation.z=-q.sx*1.73*gp;q.lg.position.x=q.x0-q.sx*.3*gp}else q.g.rotation.x=-1.65*gp}
 u.rate=(!st.air&&!st.dead)?st.v.length()/(.43*mdl.scale.x):u.rate*Math.max(0,1-dt*(st.gd<.97?3:.35));u.spin-=u.rate*dt;for(const w of u.wh)w.rotation.x=u.spin}
function flap(){if(!st.dead)st.flap=(st.flap+1)%4}
const SPLN=['수납','1단 (1/3)','2단 (2/3)','3단 (전개)'];
function splStep(d){if(st.dead)return;const n=cl((st.spl|0)+d,0,3);if(n==st.spl)return toast('에어브레이크 '+SPLN[n]+(d>0?' — 최대':' — 이미 수납'));st.spl=n;toast('에어브레이크 '+SPLN[n])}
function spl(){if(st.dead)return;st.spl=((st.spl|0)+1)%4;toast('에어브레이크 '+SPLN[st.spl])}
function rev(){if(st.air)return toast('역추진은 지상에서만','w');st.rev^=1;toast('역추진 '+(st.rev?'ON (스로틀로 세기 조절)':'OFF'))}
function trm(d){st.trim=cl(st.trim+d,-.4,.4)}
const RR=[];let RRn=0,RRd=-1;for(let i=0;i<30;i++){const m=new THREE.Mesh(new THREE.RingGeometry(38,43,36),new THREE.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:.4,side:THREE.DoubleSide,depthWrite:false,fog:false}));m.visible=false;m.userData.d=new V3();S.add(m);RR.push(m)}
let NPL=[],NPF=null,RPt=0,RPk='';
const DEP={rw:null,dz:-1,r:[],u:null,lk:null,fr:0};for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.RingGeometry(44,48,40),new THREE.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));m.visible=false;m.frustumCulled=false;S.add(m);DEP.r.push(m)}
const RL=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(120),3)),new THREE.LineBasicMaterial({color:0x38bdf8,transparent:true,opacity:.55,fog:false,depthWrite:false}));RL.frustumCulled=false;RL.visible=false;S.add(RL);
const CLR=180;
function obsH(x,z){let h=Math.max(0,terrain(x,z));if(cityD(x,z)<=0)h=Math.max(h,320);return h}
function planXZ(ax,az,bx,bz,a0){const X0=-16000,Z0=-24000,C=500,NX=66,NZ=68,N=NX*NZ,gi=(x,z)=>[cl(Math.round((x-X0)/C),0,NX-1),cl(Math.round((z-Z0)/C),0,NZ-1)];
 const[sx,sz]=gi(ax,az),[ex,ez]=gi(bx,bz),S0=sz*NX+sx,E0=ez*NX+ex,g=new Float32Array(N).fill(1e9),par=new Int32Array(N).fill(-1),dn=new Uint8Array(N),H=new Float32Array(N).fill(-1);
 const hh=i=>{if(H[i]<0){const x=X0+(i%NX)*C,z=Z0+((i/NX)|0)*C;H[i]=Math.max(obsH(x,z),obsH(x+220,z+220),obsH(x-220,z-220))}return H[i]};
 const cap=gd=>Math.min(3000,a0+.065*gd+250),hp=[];
 const push=(f,i)=>{hp.push([f,i]);let k=hp.length-1;while(k>0){const q=(k-1)>>1;if(hp[q][0]<=hp[k][0])break;[hp[q],hp[k]]=[hp[k],hp[q]];k=q}};
 const pop=()=>{const t=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let k=0;for(;;){let a=k*2+1,b=a+1,m=k;if(a<hp.length&&hp[a][0]<hp[m][0])m=a;if(b<hp.length&&hp[b][0]<hp[m][0])m=b;if(m==k)break;[hp[m],hp[k]]=[hp[k],hp[m]];k=m}}return t};
 g[S0]=0;push(Math.hypot(sx-ex,sz-ez)*C,S0);let ok=0;
 while(hp.length){const[,c]=pop();if(dn[c])continue;dn[c]=1;if(c==E0){ok=1;break}const cx=c%NX,cz=(c/NX)|0;
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){if(!dx&&!dz)continue;const x=cx+dx,z=cz+dz;if(x<0||z<0||x>=NX||z>=NZ)continue;const n=z*NX+x;if(dn[n])continue;
   const d=Math.hypot(dx,dz)*C,ng=g[c]+d,h=hh(n);if(n!=E0&&h+CLR+HG>cap(ng))continue;const cost=g[c]+d*(1+h/500);if(cost<g[n]){g[n]=cost;par[n]=c;push(cost+Math.hypot(x-ex,z-ez)*C,n)}}}
 if(!ok)return[[ax,az],[bx,bz]];
 let ids=[];for(let c=E0;c>=0;c=par[c])ids.push(c);ids.reverse();
 const pts=ids.map(c=>[X0+(c%NX)*C,Z0+((c/NX)|0)*C]);pts[0]=[ax,az];pts[pts.length-1]=[bx,bz];
 const clear=(p,q,gd)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(L/200);for(let k=1;k<n;k++){const u=k/n,x=p[0]+(q[0]-p[0])*u,z=p[1]+(q[1]-p[1])*u;if(obsH(x,z)+CLR+HG>cap(gd+L*u))return 0}return 1};
 const out=[pts[0]];let i=0,gd=0;while(i<pts.length-1){let j=pts.length-1;while(j>i+1&&!clear(pts[i],pts[j],gd))j--;gd+=Math.hypot(pts[j][0]-pts[i][0],pts[j][1]-pts[i][1]);out.push(pts[j]);i=j}
 return out}
/* 이륙 유도 링이 남아 있으면 그 끝점(+1칸)을 경로 시작점으로 → LNAV 경로가 링에서 이어짐 */
function depLead(){if(!DEP.rw||!DEP.fr||DEP.u==null)return null;const rw=DEP.rw,dz=DEP.dz,p=P.position;let m=null;
 for(const r of DEP.r)if(r.visible)m=r;if(!m)return null;
 if(Math.abs(p.x-rw.x)>2000)return null;const gs=Math.hypot(st.v.x,st.v.z);if(gs>20&&st.v.z*dz/gs<.5)return null;
 return{A:new V3(rw.x,0,m.position.z+dz*800),y:m.position.y+800*.07}}
function routeSet(){if(typeof P=='undefined'||!P||!st)return;const d0=RW[st.dep==null?CFG.dep:st.dep],t=RW[st.tgt];RPt=performance.now();
 if(!t||d0===t||CFG.free){RR.forEach(m=>m.userData.on=0);RRn=99;NPL=[];NPF=null;return}
 const p=P.position,at=att(),gs=Math.hypot(st.v.x,st.v.z);let A,a0,dv=null;
 if(st.air){const dir=gs>20?new V3(st.v.x,0,st.v.z).normalize():new V3(Math.sin(at.hd/57.2958),0,-Math.cos(at.hd/57.2958));A=p.clone().addScaledVector(dir,1500);a0=p.y;RPk='A';dv=dir.clone();const dl=depLead();if(dl){A=dl.A;a0=dl.y;dv=new V3(0,0,DEP.dz)}}
 else{const nth=at.hd<90||at.hd>270,dz=nth?-1:1;dv=new V3(0,0,dz);RPk=nth?'N':'S';
  /* 이륙 링 맨 끝(+800)에서 순항 링이 시작되도록 */
  const uP=(p.z-d0.z)*dz,same=DEP.rw&&DEP.rw.x===d0.x&&DEP.rw.z===d0.z&&DEP.u!=null,uE=(same?DEP.u:uP+minTO(d0,gs))+5600+800;
  A=new V3(d0.x,0,d0.z+dz*uE);a0=d0.el+HG+22+5600*.07+56}
 const fz=t.z+t.len/2-300+8000,F=new V3(t.x,t.el+HG+8000*.0524+30,fz),I=[t.x,fz+5000];
 /* 최종 접근 정렬: 접선 진입 + 선회 호(필요하면 한 바퀴) — 불가능한 턴 제거 */
 const vr=cl(gs,80,130),Rt=Math.min(3600,vr*vr/4.5*1.15),Aa=dv?[A.x+dv.x*2500,A.z+dv.z*2500]:[A.x,A.z];
 const cand=sd=>{const C=[t.x+sd*Rt,I[1]],dx=Aa[0]-C[0],dz=Aa[1]-C[1],d=Math.hypot(dx,dz);if(d<=Rt*1.3)return null;
  const a1=Math.atan2(dz,dx),be=Math.acos(Rt/d);let best=null;
  for(const sg of[-1,1]){const th=a1+sg*be,Tx=C[0]+Rt*Math.cos(th),Tz=C[1]+Rt*Math.sin(th),vx=-sd*Math.sin(th),vz=sd*Math.cos(th);
   if((Tx-Aa[0])*vx+(Tz-Aa[1])*vz>0){const thI=sd>0?Math.PI:0;let dl=((thI-th)*sd)%(2*Math.PI);if(dl<0)dl+=2*Math.PI;best={sd,C,th,dl,T:[Tx,Tz],len:Math.hypot(Tx-Aa[0],Tz-Aa[1])+Rt*dl}}}
  return best};
 const cs=[cand(1),cand(-1)].filter(Boolean).sort((a,b)=>a.len-b.len),arc=cs[0]||null;
 const path=[[A.x,A.z]];
 if(dv)path.push(...planXZ(Aa[0],Aa[1],arc?arc.T[0]:I[0],arc?arc.T[1]:I[1],a0));else path.push(...planXZ(A.x,A.z,arc?arc.T[0]:I[0],arc?arc.T[1]:I[1],a0));
 if(arc){const n=Math.max(2,Math.ceil(arc.dl/.1));for(let k=1;k<=n;k++){const th=arc.th+arc.sd*arc.dl*k/n;path.push([arc.C[0]+Rt*Math.cos(th),arc.C[1]+Rt*Math.sin(th)])}}
 else path[path.length-1]=[I[0],I[1]];
 path.push([F.x,F.z]);
 let L=0;const seg=[];for(let i=1;i<path.length;i++){const d=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);seg.push(d);L+=d}
 const tail=Math.hypot(F.x-I[0],F.z-I[1]),Larc=arc?arc.dl*Rt:0,L1=L-tail-Larc,sp=Math.max(3200,L1/9),pts=[];
 const at2=s=>{let a=s;for(let i=0;i<seg.length;i++){if(a<=seg[i]||i==seg.length-1){const u=seg[i]?Math.min(1,a/seg[i]):0;return[path[i][0]+(path[i+1][0]-path[i][0])*u,path[i][1]+(path[i+1][1]-path[i][1])*u]}a-=seg[i]}};
 /* 링 간격을 이어서: 이륙 링(800m) -> 1600 -> 2400 -> 순항 간격, 착륙 쪽은 순항 간격 -> 점점 좁혀 접근 링(800m)으로 */
 const ss=[];{const GU=[1600,2400];let s0=0,k=0;while(s0<L1-sp*.5){ss.push(s0);s0+=k<GU.length?Math.min(GU[k],sp):sp;k++}}
 if(arc){const n=Math.max(1,Math.round(Larc/(Rt*.8)));for(let j=0;j<n;j++)ss.push(L1+Larc*j/n)}
 ss.push(L1+Larc,L1+Larc+tail*.36,L1+Larc+tail*.68,L1+Larc+tail*.88,L);
 ss.forEach(s0=>{const q=at2(s0);pts.push({x:q[0],z:q[1],s:s0})});
 const n=Math.min(pts.length,RR.length),H0=Math.min(900,L*.1);if(n<pts.length)pts.splice(n-1,pts.length-n,pts[pts.length-1]);
 const dn=[];for(let s0=0;s0<=L+250;s0+=250){const sc=Math.min(L,s0),q=at2(sc),q2=at2(Math.min(L,sc+60)),dx=q2[0]-q[0],dz=q2[1]-q[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;let m=0;for(const o of[-350,-175,0,175,350])m=Math.max(m,obsH(q[0]+nx*o,q[1]+nz*o));dn.push({s:sc,r:m+CLR+HG})}
 const req=pts.map(q=>{let m=0;for(const d of dn)if(Math.abs(d.s-q.s)<=sp*.6&&d.r>m)m=d.r;return m});
 const al=pts.map((q,i)=>{const u=q.s/L;return Math.min(3500,Math.max(req[i],a0*(1-u)+F.y*u+H0*4*u*(1-u)))});al[al.length-1]=F.y;
 for(let i=al.length-2;i>=0;i--){const ds=pts[i+1].s-pts[i].s;al[i]=Math.max(req[i],Math.min(al[i],al[i+1]+.045*ds));al[i]=Math.max(al[i],al[i+1]-.06*ds)}al[0]=Math.max(al[0],a0);
 NPL=pts.map((q,i)=>new V3(q.x,al[i],q.z));NPF=F;
 RR.forEach((m,i)=>{if(i<NPL.length){const p0=NPL[i],a=NPL[Math.max(0,i-1)],b=NPL[Math.min(NPL.length-1,i+1)],dir=b.clone().sub(a).normalize();m.position.copy(p0);m.lookAt(p0.clone().add(dir));m.userData.d.copy(dir);m.userData.on=1}else m.userData.on=0});RRn=0}
function rpChk(){if(!st||st.dead||CFG.free||typeof P=='undefined'||!NPL.length||(ap&&ap.taOn))return;const n=performance.now();if(n-RPt<4000)return;
 if(!st.air){const h=att().hd,k=h<90||h>270?'N':'S';if(RPk&&RPk!=k)routeSet();return}
 if(RPk!='A'){routeSet();return}
 if(RRn>=NPL.length)return;const p=P.position;let b=1e9;for(let i=Math.max(0,RRn-1);i<NPL.length;i++){const q=NPL[i];b=Math.min(b,Math.hypot(p.x-q.x,p.z-q.z))}if(b>5000)routeSet()}
let RRk=-1,RRb=1e9,RRt=0;
function ringAdv(p){const gs=Math.hypot(st.v.x,st.v.z),n=performance.now();
 while(RRn<RR.length&&RR[RRn].userData.on){const m=RR[RRn],rel=p.clone().sub(m.position),dist=rel.length(),pass=rel.dot(m.userData.d);let why=0;
  if(pass>0)why=dist<4500?1:2;
  else if(st.air&&gs>25){const hx=st.v.x/gs,hz=st.v.z/gs,beh=(m.position.x-p.x)*hx+(m.position.z-p.z)*hz<0,Rt=gs*gs/4.5;
   if(beh&&dist<2*Rt+800)why=3;
   else{if(RRk!==RRn){RRk=RRn;RRb=dist;RRt=n}else if(dist<RRb-100){RRb=dist;RRt=n}else if(n-RRt>15000)why=4}}
  if(!why)break;
  if(why>1&&RRn+1<NPL.length)toast('링을 놓칠 것 같아 → 다음 링으로 경로 변경','w');
  RRn++;RRk=-1}}
/* 최소 이륙거리: 현재 속도에서 이륙 속도(양력=중량)까지 최대추력 가속 거리 + 회전·상승(약 4초) */
function minTO(rw,v0){const m=EM+st.fuel+(st.pax|0)*95,rho=1.225*Math.exp(-Math.max(rw.el,0)/8500),sr=rho/1.225,fe=st.flap>0?st.flap:2,c0=.2+FL[Math.min(3,fe)],CLr=c0+5*.15,vLO=Math.max(VR,Math.sqrt(2*m*G/(rho*WA*CLr))),CD=CD0+CDI*c0*c0*.69+fe*.012+.02;
 let v=Math.max(0,v0),x=0;
 for(let i=0;i<600&&v<vLO;i++){const dt=.25,qd=.5*rho*v*v,T=2*TT*Math.pow(sr,.75)*(1-TMK*Math.min(v/340.3,.85)),a=(T-qd*WA*CD)/m-.025*G;if(a<.05)break;v=Math.min(vLO,v+a*dt);x+=v*dt}
 return Math.max(150,x+vLO*4)}
function ringU(){rpChk();const p=P.position,show=!CFG.free&&(CFG.ring>0||(ap&&ap.nav))&&!st.dead,rt=CFG.ring==2||!!(ap&&ap.nav);
 {const q=ils(),hl=!rt||RRn>=NPL.length||ap.appr;let nx=true;
  APR.forEach((a,i)=>a.forEach(m=>{const on=show&&i==st.tgt&&m.userData.d<q.d-60&&q.d<16000;m.visible=on;if(on){const f=nx&&hl;if(f)nx=false;m.material.color.setHex(f?0xfacc15:0x38bdf8);m.material.opacity=f?.85:.35;m.scale.setScalar(1)}}))}
 {const at=att(),gs0=Math.hypot(st.v.x,st.v.z);
   if(show&&!st.air&&!st.landed){const rw=rwAt(p.x,p.z,200),dz0=(at.hd<90||at.hd>270)?-1:1;
    if(rw!==DEP.rw||dz0!==DEP.dz||!rw)DEP.lk=null;
    DEP.rw=rw;DEP.dz=dz0;DEP.fr=0;
    if(rw){const uP=(p.z-rw.z)*dz0;
     if(DEP.lk==null||gs0<2.5)DEP.lk=uP+minTO(rw,gs0);   /* 정지 중엔 계속 재계산, 구르기 시작하면 고정 */
     DEP.u=Math.max(DEP.lk,uP+350+gs0*2)}               /* 이륙 전 지점을 지나쳐도 항상 기체 앞에 링 */}
   else if(!show||!DEP.rw||!st.air||p.y-DEP.rw.el>900||Math.abs(p.x-DEP.rw.x)>3000||Math.abs(p.z-DEP.rw.z)>DEP.rw.len/2+9000){DEP.rw=null;DEP.lk=null;DEP.u=null}
   else DEP.fr=1;                                        /* 이륙함 → 링 고정, DEP.u 갱신 중단 */
   const rw=DEP.rw,dz=DEP.dz;let nx=true;
   DEP.r.forEach((m,i)=>{let vis=false;if(rw&&DEP.u!=null){const s=i*800;m.position.set(rw.x,rw.el+HG+22+s*.07,rw.z+dz*(DEP.u+s));vis=(m.position.z-p.z)*dz>60}
    m.visible=vis;if(vis){const f=nx;nx=false;m.material.color.setHex(f?0xfacc15:0x38bdf8);m.material.opacity=f?.85:.35;m.scale.setScalar(1)}})}
 ringAdv(p);
 const depVis=DEP.r.some(m=>m.visible);
 RRd=RRn<RR.length&&RR[RRn].userData.on?p.distanceTo(RR[RRn].position):-1;
 RR.forEach((m,i)=>{const on=show&&rt&&m.userData.on&&i>=RRn;m.visible=!!on;if(on){const nx=i==RRn&&!depVis;m.material.color.setHex(nx?0xfacc15:0x38bdf8);m.material.opacity=nx?.85:.32;m.scale.setScalar(1)}});
 {const o2=show&&rt&&RRn<NPL.length;RL.visible=!!o2;if(o2){const a=RL.geometry.attributes.position.array;let k=0;a[k++]=p.x;a[k++]=p.y;a[k++]=p.z;for(let i=RRn;i<NPL.length&&k<117;i++){a[k++]=NPL[i].x;a[k++]=NPL[i].y;a[k++]=NPL[i].z}RL.geometry.setDrawRange(0,k/3);RL.geometry.attributes.position.needsUpdate=true}}}
function cycDep(){const n=RW.length;CFG.dep=(CFG.dep+1)%n;if(!CFG.free&&CFG.dst==CFG.dep)CFG.dst=(CFG.dst+1)%n;toast('출발 공항 '+RW[CFG.dep].sn+' — 아래 시작 버튼으로 적용')}
function cycDst(){const n=RW.length;CFG.fb=0;if(CFG.free){CFG.free=0;CFG.dst=(CFG.dep+1)%n}else{let d=CFG.dst+1;if(d==CFG.dep)d++;if(d>=n)CFG.free=1;else CFG.dst=d}
 if(!st.air&&!st.pax&&!st.hasTO){if(!CFG.free)st.tgt=CFG.dst;routeSet()}toast(CFG.free?'자유 비행 — 링·목적지 없음':'도착 공항 '+RW[CFG.dst].sn)}
function freeT(){CFG.fb=0;CFG.free^=1;if(CFG.free)toast('자유 비행 — 링·임무 없이 마음껏 날아','g');else{if(CFG.dst==CFG.dep)CFG.dst=(CFG.dep+1)%RW.length;if(!st.pax)st.tgt=CFG.dst;toast('도착 공항 '+RW[CFG.dst].sn+' — 링·임무 켜짐','g')}routeSet()}
function cycRing(){CFG.ring=(CFG.ring+2)%3;toast(['링 끔','진입 링만','경로 + 진입 링'][CFG.ring])}
function cfgU(){BT.sd.textContent='출발 공항: '+RW[CFG.dep].sn;BT.sa.textContent='도착: '+(CFG.free?'자유 비행':RW[CFG.dst].sn);BT.sr.textContent='링: '+['끔','진입만','경로+진입'][CFG.ring];BT.ss.textContent='시간 연동 '+(SKT.real?'ON':'OFF');BT.ss.classList.toggle('on',!!SKT.real);BT.sf.textContent='자유 비행 '+(CFG.free?'ON':'OFF');BT.sf.classList.toggle('on',!!CFG.free)}

let CKP=-1;const CKN=['이륙 전','이륙','상승','순항','하강','착륙·접근','착륙 후'];
function ckU(){const kt=st.ias*1.944,alt=P.position.y,vy=st.v.y,th=st.thr,al=!!$('al').textContent,e2=(EW[0]>0&&!st.cut[0])||(EW[1]>0&&!st.cut[1]),fl=!st.fsys||st.fuel>2500,t0=Math.abs(st.trim)<.06,fo=st.flap==1||st.flap==2;
 const ph=!st.air?(st.hasTO?6:(th>.6||kt>40?1:0)):(ap.appr||(alt<450&&st.hasTO)?5:alt>900&&Math.abs(vy)<3.5?3:vy<-3.5?4:2),v=CKP<0?ph:CKP;
 const C=[[['엔진 2기 가동',e2],['연료 충분',fl],['플랩 1~2',fo],['트림 중립',t0],['스포일러 수납',!st.spl],['승객 탑승',st.pax>0],['브레이크 해제',!st.brake]],
 [['이륙 추력',th>.85],['브레이크 해제',!st.brake],['플랩 1~2',fo],['140kt 이상 (로테이션)',kt>=140],['상승률 양(+)',st.air&&vy>1.5],['기어 올림',st.air&&!st.gt]],
 [['기어 올림',!st.gt],['플랩 수납',!st.flap],['스포일러 수납',!st.spl],['상승 속도 200~290kt',kt>=200&&kt<=290],['오토파일럿 사용',ap.on]],
 [['순항 고도 유지',alt>900&&Math.abs(vy)<3.5],['순항 속도 220~300kt',kt>=220&&kt<=300],['기어·플랩·스포일러 수납',!st.gt&&!st.flap&&!st.spl],['오토파일럿 ON',ap.on],['엔진 2기 정상',e2],['연료 확인',fl],['경고 없음',!al],['트림 중립',t0]],
 [['하강률 적정 (3~14 m/s)',vy<-3&&vy>-14],['속도 260kt 이하',kt<=260],['오토파일럿 ON',ap.on],['스포일러 수납',!st.spl],['플랩 0~1',st.flap<=1]],
 [['기어 내림',st.gt],['플랩 2 이상',st.flap>=2],['속도 160kt 이하',kt<=160],['스포일러 수납',!st.spl],['엔진 2기 정상',e2]],
 [['스포일러 수납',!st.spl],['플랩 수납',!st.flap],['저속 (25kt 이하)',kt<=25],['승객 하차 완료',!st.pax]]][v];
 $('ck').innerHTML='<b>'+CKN[v]+' 체크리스트</b> <small style="color:#9bb8c9">'+C.filter(q=>q[1]).length+'/'+C.length+' · '+(CKP<0?'자동':'수동')+' (탭: 단계 변경)</small>'+C.map(q=>'<div style="color:'+(q[1]?'#3ddc84':'#ffb020')+'">'+(q[1]?'[x] ':'[ ] ')+q[0]+'</div>').join('')}

const APU={b1:0,b2:0,am:0,as:0,n:0,bl:0,ag:0};
// 활주로 시작: 전원·부팅·엔진 2기·이륙 설정까지 끝난 상태 (브레이크만 걸려 있음)
function readyRwy(){APU.b1=APU.b2=1;APU.am=APU.as=APU.bl=APU.ag=APU.n=0;st.cut=[0,0];st.n1=[.2,.2];st.thr=0;st.flap=st.fp=1;st.trim=0;st.spl=st.sp=0;st.rev=0;st.gt=st.gd=1;st.brake=1;LS.auto=1;
 try{PWR.on=1;PWR.t=10;PWR.ok=1;PWR.bt=-1}catch(e){console.warn(e)}}
function apuReset(air){APU.b1=APU.b2=air?1:0;APU.am=APU.as=APU.bl=APU.ag=0;APU.n=0}
const apuOk=()=>APU.am&&APU.n>=1,bat=()=>APU.b1||APU.b2,gpuOk=()=>GPS.ph==2,elec=()=>!!(bat()||gpuOk()); // 기체 전원: 배터리 1·2 중 하나라도 켜져 있어야 객실등·외부등·와이퍼 작동
function apuTick(dt){if(!st||!st.fuel&&st.fuel!==0)return;if(APU.am&&st.fuel>0){if(APU.as){APU.n=Math.min(1,APU.n+dt/9);if(APU.n>=1){APU.as=0;toast('APU AVAIL — 이제 APU BLEED를 켜세요','g')}}}else{APU.as=0;APU.n=Math.max(0,APU.n-dt/7)}if(!APU.am&&APU.n<=0){APU.bl=0;APU.ag=0}}
function engSet(i,on){if(!ENBK[i])return;if(!ew(i)||st.edead[i])return toast('엔진'+(i+1)+' 파손 — 사용 불가','w');(st.man||(st.man=[0,0]))[i]=on?0:1;if(on&&st.hnd)st.hnd[i]=0;
 if(on){const ckv=cm==1&&!st.dead;if(!ckv&&!st.air&&!bat())APU.b1=APU.b2=1;if(!st.air&&ckv&&!(!st.cut[1-i]||(apuOk()&&APU.bl)))return toast('엔진 시동엔 블리드 공기가 필요해요 — APU 시동 → APU BLEED (상단 가이드 버튼)','w');if(st.fire[i]>0)return toast('엔진'+(i+1)+' 화재 중 — 시동 불가','w');if(st.fsys&&st.fuel<=0)return toast('연료 없음 — 시동 불가','w');st.cut[i]=0;toast('엔진'+(i+1)+' 시동','g')}else{st.cut[i]=1;toast('엔진'+(i+1)+' 정지')}}
function engT(i){if(st.dead||st.ej)return;if(i<2)engSet(i,!!st.cut[i]);else{const on=st.cut[0]&&st.cut[1]?1:0;engSet(0,on);engSet(1,on)}}
function fuelT(){if(st.dead)return;st.fsys^=1;FS=st.fsys;toast(st.fsys?'연료 시스템 ON — 연료 소모 · 연료 구역(주황 기둥)에서 충전':'연료 시스템 OFF — 연료 무한',st.fsys?'g':'w')}
function mis(dt){apuTick(dt);if(st.dead||st.ej)return;const p=P.position,sp=st.v.length(),gnd=!st.air&&sp<3;
 if(BK&&BK.on&&!st.pax)BK=null;if(CFG.fb&&!BK&&!st.pax){CFG.fb=0;CFG.free=1;routeSet();toast('자유 비행으로 돌아왔어요','g')}st.bw=0;if(!st.pax){const g=gnd&&!CFG.free?GA.find(q=>bkOK(q)&&Math.hypot(p.x-q.x,p.z-q.z)<q.r):null;
  if(g){if(!st.bd)st.bn=Math.round(rnd(PXL,PXH));const rdy=!g.br||g.cur>=.98;if(rdy&&!st.bok&&!st.bd&&!st.pb&&(CLN.ph<0||CLN.ph==5))st.bw=1;if(rdy&&st.bok)st.bd=Math.min(1,st.bd+dt/pxT(st.bn));else st.bd=0;
   if(st.bd>=1){st.pax=st.bn;st.bd=0;st.bok=0;const k=BK.tg;st.dep=g.i;st.tgt=k;st.tg=BK.tgg||null;BK.on=1;routeSet();toast('승객 '+st.pax+'명 탑승 완료! 목적지 '+RW[k].sn,'g')}}
  else{st.bok=0;st.bd=Math.max(0,st.bd-dt*.5)}}
 else if(gnd&&!CFG.free){const tg=tgGate();if(tg&&st.gate===tg&&!st.pb&&(!tg.br||tg.cur>=.98)){st.bd=Math.min(1,st.bd+dt/pxT(st.pax));if(st.bd>=1){const di=st.dep??CFG.dep,fare=Math.round(st.pax*(40+Math.hypot(RW[di].x-RW[st.tgt].x,RW[di].z-RW[st.tgt].z)/1000*6)*(apD(di).fm+apD(st.tgt).fm)/2);const gf=Math.round(apD(st.tgt).fee*.45),sf=Math.round(st.pax*7+(apD(st.tgt).big?450:180));MONEY-=gf+sf;LED.gate+=gf;LED.svc+=sf;MONEY+=fare;TOT[0]++;TOT[1]+=st.pax;const rw=RW[st.tgt],m='승객 '+st.pax+'명이 '+rw.sn+' 게이트 '+tg.n+'에 안전하게 도착! 하차 완료 +$'+fare.toLocaleString()+' · 게이트료 -$'+gf.toLocaleString()+' · 서비스료 -$'+sf.toLocaleString()+' (잔액 $'+MONEY.toLocaleString()+' · 누적 '+TOT[0]+'회 · '+TOT[1]+'명)';sv();if(st.landed&&!st.landed.shown)st.landed.d+=' '+m;toast(''+m,'g');settle(di,st.tgt,st.pax,fare);const pn=st.pax,ti=st.tgt;st.pax=0;st.bd=0;BK=null;if(window.svcStart)svcStart(pn,ti)}}else if(st.bd>0)st.bd=Math.max(0,st.bd-dt*.5)}}
function settle(a,b,pax,fare){const f=LED.fuel,l=LED.fee,g=LED.gate,v=LED.svc,n=fare-f-l-g-v,F=v=>'$'+Math.abs(v).toLocaleString();$('stb').innerHTML='<h3>'+RW[a].sn+' → '+RW[b].sn+' 정산</h3><div class="r"><span>운임 수입 ('+pax+'명)</span><b class="p">+'+F(fare)+'</b></div><div class="r"><span>연료비</span><b class="m">−'+F(f)+'</b></div><div class="r"><span>착륙료</span><b class="m">−'+F(l)+'</b></div><div class="r"><span>게이트료</span><b class="m">−'+F(g)+'</b></div><div class="r"><span>서비스료 (지상조업·푸시백)</span><b class="m">−'+F(v)+'</b></div><div class="r t"><span>순이익</span><b class="'+(n<0?'m':'p')+'">'+(n<0?'−':'+')+F(n)+'</b></div><div class="r"><span>잔액</span><b class="'+(MONEY<0?'m':'')+'">'+(MONEY<0?'−':'')+F(MONEY)+'</b></div>'+(MONEY<0?'<div class="w">잔액이 마이너스예요</div>':'');LED.fuel=LED.fee=LED.gate=LED.svc=0;$('stl').style.display='flex'}
function mi(){if(CFG.free){$('mi').style.display='none';return}$('mi').style.display='';const p=P.position,D=d=>d>=1000?(d/1000).toFixed(1)+'km':Math.round(d)+'m',nr=L=>{let b=null,bd=1e9;for(const q of L){const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<bd){bd=d;b=q}}return[b,bd]};let s='';
 if(st.pax){const b=brgTo();s='<b>승객 '+st.pax+'명 → '+RW[st.tgt].sn+'</b> '+D(b.d)+(tgGate()?'<small>도착 게이트 '+tgGate().n+' — 유도로로 이동해 정지선에 접현하면 하차</small>'+(st.bd>0?'<div class="bar"><i style="width:'+Math.round(st.bd*100)+'%"></i></div>':''):'<small>목적지 공항에 착륙</small>')}
 else if(st.bw)s='<b>탑승교 접속 완료</b><small>아래 버튼을 누르면 승객이 탑승해요</small>';
 else if(st.bd>0)s='<b>탑승 중 '+Math.round(st.bd*st.bn)+' / '+st.bn+'명</b><div class="bar"><i style="width:'+Math.round(st.bd*100)+'%"></i></div><small>정지 상태를 유지해</small>';
 else if(!BK)s='<b>예약 없음</b><small>패드(예약)에서 항공편을 예약해야 탑승할 수 있어요</small>';else{const g=bkTarget(),d=Math.hypot(p.x-g.x,p.z-g.z),bg=(Math.atan2(g.x-p.x,-(g.z-p.z))*57.2958+360)%360,here=nr(GS)[0]&&nr(GS)[0].i==BK.dep&&nr(GS)[1]<2500;s='<b>예약 '+BK.no+' · '+RW[BK.dep].sn+(BK.gt?' 게이트 '+BK.gt.n:'')+'</b> '+D(d)+' · '+String(Math.round(bg)%360).padStart(3,'0')+'°<small>'+(here?(BK.gt?'게이트 '+BK.gt.n+' 청록 기둥 안에서 멈추면 탑승':'청록 기둥 안에서 멈추면 탑승'):'예약한 출발 공항까지 직접 이동하세요 (순간이동 없음)')+'</small>'}
 if(!st.pax&&st.gate&&st.gate.br&&st.gate.cur<.98&&!st.pb)s='<b>탑승교 접속 중 '+Math.round(st.gate.cur*100)+'%</b><small>접속이 끝나면 탑승 승인 버튼이 나와요</small>';
 if(RRd>0&&!CFG.free&&(CFG.ring==2||ap.nav))s+='<small style="color:#facc15">◎ 다음 링 '+D(RRd)+'</small>';
 if(st.fsys){if(FO)s+='<small style="color:#fb923c">연료 보급 '+(FO.ph==2?'중 ':'준비 ')+Math.round(st.fuel/FMAX*100)+'% / 한도 '+FLIM+'%</small>';else if(false)s+='<small style="color:#fb923c">충전 중 '+Math.round(st.fuel/FMAX*100)+'% · $'+(st.fp$||0).toFixed(2)+'/kg</small>';else if(st.fuel<FMAX*.45){const[f,d]=nr(FZ);s+='<small style="color:#fb923c">연료 구역 '+RW[f.i].sn+' '+D(d)+' · $'+fuelP(f.i).toFixed(2)+'/kg</small>'}}
 if(st.pb)s+='<small>푸시백 중 '+Math.max(0,Math.round(st.pb.d))+' / '+Math.round(st.pb.g.pbL)+'m</small>';else if(st.gate)s+='<small>터그 트럭 대기 — T 키 / 푸시백 버튼 · 연료 버튼에서 연료차 호출</small>';if(TOT[0])s+='<small>누적 '+TOT[0]+'회 · '+TOT[1]+'명</small>';
 $('miT').innerHTML=s;$('miBd').style.display=st.bw&&!st.pax?'':'none'}
{const b=$('miBd');if(b){b.onclick=e=>{e.stopPropagation();if(st&&st.bw){st.bok=1;st.bw=0;toast('탑승 승인 — 승객이 탑승 중','g')}}}}

const SKY=[{top:[.1,.33,.66],mid:[.34,.6,.88],hor:[.77,.89,.96],sc:[1,.93,.78],sun:[.35,.84,.28],n:0,lp:[500,1200,400]},{top:[.1,.17,.38],mid:[.52,.42,.55],hor:[.91,.64,.48],sc:[1,.5,.22],sun:[.72,.17,.45],n:.3,lp:[1500,260,900]},{top:[.005,.01,.04],mid:[.02,.04,.1],hor:[.043,.082,.15],sc:[.35,.4,.6],sun:[-.4,.55,.3],n:1,lp:[-300,600,200]}];
function setSky(t){const k=SKY[t],U=dome.userData.U;U.top.value.set(...k.top);U.mid.value.set(...k.mid);U.hor.value.set(...k.hor);U.sunCol.value.set(...k.sc);U.sun.value.set(...k.sun);U.night.value=k.n;SUND.set(...k.sun).normalize();sunL.position.copy(SUND).multiplyScalar(1800)}
let tod=0;function sky(){tod=(tod+1)%3;SKT.real=0;NI=[0,.4,1][tod];cityM.forEach(m=>m.emissiveIntensity=[0,.35,1][tod]);P.traverse(o=>{if(o.isMesh){o.material.envMapIntensity=[1.15,.7,.18][tod]*envK();if(o.material.name=='win')o.material.emissive.setHex(tod==2?0xd0b070:0x333333)}});const f=[0xc4e2f5,0xe8a47a,0x0b1526][tod];S.fog.color.setHex(f);S.background.setHex(f);setSky(tod);cloudTint(tod);sunL.intensity=[2.15,1.3,.12][tod];hemi.intensity=[.7,.45,.12][tod];R.toneMappingExposure=[1.12,1,.8][tod];sunL.color.setHex([0xfff3dc,0xff9a55,0x8fa8ff][tod])}
let NI=0;const SKT={real:1,h:12,k:0,t:-99999,i:0};
function skyTime(h){h=(h%24+24)%24;SKT.h=h;const a=Math.PI*(h-6)/12,e=Math.sin(a);let w;
 if(e>.35)w=[1,0,0];else if(e>0)w=[e/.35,1-e/.35,0];else if(e>-.2)w=[0,1+e/.2,-e/.2];else w=[0,0,1];
 const U=dome.userData.U,mx=f=>[0,1,2].map(j=>SKY[0][f][j]*w[0]+SKY[1][f][j]*w[1]+SKY[2][f][j]*w[2]),dt=q=>q[0]*w[0]+q[1]*w[1]+q[2]*w[2];
 U.top.value.set(...mx('top'));U.mid.value.set(...mx('mid'));U.hor.value.set(...mx('hor'));U.sunCol.value.set(...mx('sc'));U.night.value=dt([0,.3,1]);
 const sv=[Math.cos(a)*.9,Math.max(Math.sin(a)*.85,0)+.05,.28],ns=SKY[2].sun,sn=[0,1,2].map(j=>sv[j]*(1-w[2])+ns[j]*w[2]);U.sun.value.set(...sn);SUND.set(...sn).normalize();sunL.position.copy(SUND).multiplyScalar(1800);
 cityM.forEach(m=>m.emissiveIntensity=dt([0,.35,1]));NI=dt([0,.4,1]);
 const cm3=(x,y,z)=>new THREE.Color(x).multiplyScalar(w[0]).add(new THREE.Color(y).multiplyScalar(w[1])).add(new THREE.Color(z).multiplyScalar(w[2])),fc=cm3(0xc4e2f5,0xe8a47a,0x0b1526);S.fog.color.copy(fc);S.background.copy(fc);
 sunL.intensity=dt([2.15,1.3,.12]);hemi.intensity=dt([.7,.45,.12]);R.toneMappingExposure=dt([1.12,1,.8]);sunL.color.copy(cm3(0xfff3dc,0xff9a55,0x8fa8ff));
 const k=w[0]>=w[1]&&w[0]>=w[2]?0:w[1]>=w[2]?1:2;if(k!=SKT.k||!SKT.i){SKT.i=1;SKT.k=k;tod=k;P.traverse(o=>{if(o.isMesh){o.material.envMapIntensity=[1.15,.7,.18][k]*envK();if(o.material.name=='win')o.material.emissive.setHex(k==2?0xd0b070:0x333333)}});cloudTint(k)}}
function skySyncT(){SKT.real^=1;SKT.t=0;toast(SKT.real?'실제 시각에 맞춰 하늘이 바뀌어':'시간 연동 OFF',SKT.real?'g':'')}
function skyHr(d){SKT.real=0;skyTime(SKT.h+d);toast('하늘 시각 '+String(Math.floor(SKT.h)).padStart(2,'0')+':00')}
function brk(){st.brake^=1}
function asst(){st.assist^=1;toast('안정화 보조 '+(st.assist?'ON':'OFF'))}
function camN(){if(fc){fcT();return}cm=(cm+1)%3;toast(['3인칭 추적','조종석','궤도 (자이로=기체 조종, 드래그=시점 회전)'][cm]);}
function apOff(m){ap.on=ap.appr=ap.nav=0;ap.gy=0;gyro.ready=false;toast(m,'w')}
function apT(){if(st.dead||st.ej)return;if(!ap.on&&!st.air)return toast('오토파일럿은 이륙 후에만 켤 수 있다','w');ap.on^=1;ap.appr=0;ap.nav=0;ap.gy=0;st.ps=null;st.sa=0;if(!ap.on)gyro.ready=false;
 if(ap.on){const a=att();ap.hdgT=Math.round(a.hd/5)*5%360;ap.altT=Math.round(P.position.y*3.281/100)*100/3.281;ap.spdT=Math.max(60,Math.round(st.ias*1.944/5)*5/1.944);ap.i=0;ap.vsOn=0;ap.exp=0;ap.ch=1;toast('AP ON — 고도/방향/속도 유지','g')}else toast('AP OFF')}
function apAdj(k,d){if(ap.appr)return toast('APPR 중에는 목표값 변경 불가 — 접근 모드를 먼저 해제해','w');if(k=='a')ap.altT=Math.max(0,ap.altT+d/3.281);else if(k=='h'){ap.hdgT=(ap.hdgT+d+360)%360;if(ap.nav){ap.nav=0;toast('LNAV 해제 — 수동 방향')}}else if(k=='v'){ap.vsOn=1;ap.vsSel=cl((ap.vsSel||0)+d/196.85,-12,12)}else ap.spdT=Math.max(60,ap.spdT+d/1.944);if(!ap.on)toast('목표값 변경 (AP 켤 때 현재 값으로 다시 맞춰짐)')}
/* PAPI: 활주로 쪽 등부터 3.5° / 3.17° / 2.83° / 2.5° 기준. 기준보다 높으면 흰색, 낮으면 빨간색 → 흰2+빨강2 = 정상(3°) */
const PAPI_TH=[3.5,3.17,2.83,2.5];
function papiTick(){if(st.dead)return;const p=P.position;for(const u of PAPI){const q=u.m.position,dz=p.z-q.z,hd=Math.hypot(p.x-q.x,dz);let w=u.i<2,sc=1;
  if(dz>20&&hd<16000&&st.air){w=Math.atan2(p.y-q.y,hd)*57.2958>PAPI_TH[u.i];sc=cl(hd/700,1,8)}
  if(w!==u.w){u.w=w;u.m.material.color.setHex(w?0xffffff:0xff2222)}if(Math.abs(sc-u.s)>.05){u.s=sc;u.m.scale.setScalar(sc)}}}
function ils(){const rw=RW[st.tgt],d=P.position.z-(rw.z+rw.len/2-300),x=P.position.x-rw.x,h=P.position.y-rw.el-HG;return{rw,d,x,h,gs:Math.max(0,d)*.0524}}
function icpNeed(x,hd){const a=Math.abs(x),k=a>1000?5370+(a-1000)*1.73:1910*Math.log(Math.max(a,60)/60);return k*1.15+Math.abs(hd)*20}
function apprOK(){const q=ils(),hd=((att().hd+180)%360)-180;
 if(!st.air||q.d<1500||q.d>14000||Math.abs(hd)>80)return'ILS 포착 불가: 활주로 남쪽 1.5~14km, 활주로 방향으로 접근해';
 if(q.d-1800<icpNeed(q.x,hd))return'ILS 포착 불가: 중심선에서 너무 멀어 — 정렬 후 다시 (LNAV 경로를 따르면 자동으로 맞춰줘)';
 for(let d=1500;d<=Math.min(q.d,14000);d+=500){if(obsH(q.rw.x,q.rw.z+q.rw.len/2-300+d)+60+HG>q.rw.el+HG+d*.0524)return'ILS 불가: 진입 경로에 지형·장애물'}
 return''}
function appr(){if(st.dead||st.ej)return;if(ap.appr){ap.appr=ap.on=0;gyro.ready=false;return toast('접근 모드 해제')}const w=apprOK();if(w)return toast(w,'w');
 ap.on=ap.appr=1;ap.nav=0;ap.taOn=0;ap.taH=null;ap.i=0;ap.gy=0;ap.xi=0;ap.gi=0;st.ps=null;st.sa=0;st.trim=0;st.spl=0;st.gt=1;st.flap=3;toast('APPR: ILS 자동착륙 — 중앙선 자동 포착','g')}
function goAround(why){st.gt=0;st.flap=Math.min(st.flap,1);st.thr=1;ap.spdT=100;ap.i=0;ap.taOn=0;ap.taH=null;ap.gaN=(ap.gaN||0)+1;
 if(!CFG.free&&ap.gaN<2){ap.nav=1;routeSet();toast(why+' — 경로를 다시 잡고 한 번 더 진입해요','w')}
 else{ap.nav=0;ap.navArm=0;toast(why+(CFG.free?'':' · 두 번째라 자동 재접근을 멈춰요. 고도 유지 중 — LNAV를 다시 켜거나 수동 착륙하세요'),'w')}}
function autoLand(){if(!st||st.dead||st.ej)return;if(!st.air)return toast('자동 착륙은 이륙한 뒤에 쓸 수 있어요','w');if(ap.appr)return toast('이미 자동 착륙 중이에요');
 const old=st.tgt,keep=st.pax>0&&!CFG.free,hd=att().hd,p=P.position;let now=-1,nd=1e9,best=old,bc=1e12;
 for(let i=0;i<RW.length;i++){if(keep&&i!==old)continue;const w=RW[i];st.tgt=i;if(!apprOK()){const d=ils().d;if(d<nd){nd=d;now=i}}
  const dx=w.x-p.x,dz=w.z+w.len/2-300+8000-p.z,d=Math.hypot(dx,dz),b=Math.atan2(dx,-dz)*57.2958,c=d+Math.abs(((b-hd+540)%360)-180)*60+Math.abs(((hd+180)%360)-180)*30;if(c<bc){bc=c;best=i}}
 const i=now>=0?now:best;st.tgt=i;ap.gaN=0;
 if(CFG.free||i!==old){CFG.free=0;CFG.fb=0;CFG.dst=i;st.tg=null}
 if(st.dep===i||(st.dep==null&&CFG.dep===i))st.dep=(i+1)%RW.length;
 if(!ap.on)apT();if(!ap.on)return;
 if(now>=0){appr();if(ap.appr)return toast('자동 착륙 — '+RW[i].sn+' 활주로가 정면이라 바로 접근해요','g')}
 ap.appr=0;ap.nav=1;ap.taOn=0;ap.taH=null;routeSet();toast('자동 착륙 — '+RW[i].sn+' 활주로로 경로를 잡고 정렬한 뒤 착륙해요','g')}
/* AP 수직 명령 보정: (1) 바로 직전 값에서 초당 3 m/s 씩만 바뀌게(승객 승차감, 고도 포착 때 피치가 확 꺾이지 않게) (2) 실속 여유 보호: 속도가 현재 형상 실속속도의 1.2배 아래면 상승 금지, 추력이 모자라 목표 속도보다 8m/s 이상 느리면 상승률 감소. 지형회피·ILS(urgent)는 보정 없음 */
function apVs(v,urgent,dt,vy){if(!ap.on||ap.vc==null||!(ap.vct>performance.now()-500))ap.vc=urgent?v:vy;ap.vct=performance.now();
 if(!urgent){const fi=Math.min(3,Math.floor(st.fp)),vsl=Math.sqrt(2*(EM+st.fuel+(st.pax|0)*95)*G/(1.225*WA*Math.min(2.3,.2+FL[fi]+1.5)));
  if(v>0){if(st.ias<vsl*1.2)v=Math.min(v,0);else if(st.thr>.9&&st.ias<ap.spdT-8)v*=cl(1-(ap.spdT-8-st.ias)/12,0,1)}
  ap.vc+=cl(v-ap.vc,-3*dt,3*dt)}else ap.vc=v;
 return ap.vc}
function apNavT(){if(st.dead||st.ej)return;if(st.air&&!ap.nav)ap.gaN=0;if(CFG.free)return toast('자유 비행에는 경로가 없어','w');if(!st.air){ap.navArm^=1;if(ap.navArm&&(!NPL.length||RPk=='A'))routeSet();return toast(ap.navArm?'LNAV 대기 — 이륙 링을 따라 이륙하면 자동 연결 (링 → 순항 → 착륙 링까지 LNAV가 담당)':'LNAV 대기 해제',ap.navArm?'g':'w')}ap.navArm=0;
 if(ap.nav){ap.nav=0;return toast('LNAV 해제')}if(!ap.on)apT();if(!ap.on)return;ap.nav=1;ap.appr=0;if(!NPL.length||RPk!='A')routeSet();toast('LNAV ON — 경로 자동 추적 · 지형 회피 우선','g')}
function lnav(p,at){if(!st.air||CFG.free||!NPL.length)return;const n=NPL.length,j=RRn;
 if(j<1&&DEP.rw&&DEP.fr){let m=null,lst=null;for(const r of DEP.r)if(r.visible){lst=r;if(!m&&(r.position.z-p.z)*DEP.dz>700)m=r}
  m=m||lst;if(m){ap.hdgT=(Math.atan2(m.position.x-p.x,-(m.position.z-p.z))*57.2958+360)%360;ap.altT=m.position.y;return}}
 if(j>=n){const q=ils(),t=performance.now(),hd=((at.hd+180)%360)-180;ap.spdT=Math.min(ap.spdT,85);
  ap.hdgT=(cl(-q.x*.05,-30,30)+360)%360;ap.altT=q.rw.el+HG+cl(q.d,0,14000)*.0524+30;
  if(!(ap.lt>t)){ap.lt=t+500;
   if(q.d<3500||q.d>16000||(q.d<8500&&Math.abs(q.x)>700)){if(!(ap.rt>t)){ap.rt=t+8000;toast('ILS 정렬 실패 → 경로 재설정','w');routeSet()}}
   else if(q.d>=3500&&q.d<=14000&&Math.abs(q.x)<200&&Math.abs(hd)<10&&Math.abs(q.h-q.gs)<150&&!apprOK())appr()}return}
 if(j>=n-3)ap.spdT=Math.min(ap.spdT,95);
 const T=NPL[j];if(j==0){ap.hdgT=(Math.atan2(T.x-p.x,-(T.z-p.z))*57.2958+360)%360;ap.altT=T.y;return}
 const a=NPL[j-1],abx=T.x-a.x,abz=T.z-a.z,L=Math.hypot(abx,abz)||1,u=cl(((p.x-a.x)*abx+(p.z-a.z)*abz)/(L*L),0,1),gs=Math.hypot(st.v.x,st.v.z),LA=cl(gs*8,700,1400);let sd=u*L+LA,tx,tz,ty;
 if(sd<=L||j+1>=n){const w=Math.min(1,sd/L);tx=a.x+abx*w;tz=a.z+abz*w;ty=a.y+(T.y-a.y)*w}else{const b=NPL[j+1],bx=b.x-T.x,bz=b.z-T.z,L2=Math.hypot(bx,bz)||1,w=Math.min(1,(sd-L)/L2);tx=T.x+bx*w;tz=T.z+bz*w;ty=T.y+(b.y-T.y)*w}
 ap.hdgT=(Math.atan2(tx-p.x,-(tz-p.z))*57.2958+360)%360;ap.altT=ty}
function apTA(p,v,at){const gs=Math.hypot(v.x,v.z);if(gs<25||!st.air){ap.taOn=0;return null}
 const rq=ap.appr?ils():null,base=ap.appr?40:CLR,clr=base+(ap.taOn?60:0),dmax=ap.appr?Math.min(Math.max(0,rq.d-200),gs*12):gs*40,ex=(dx,dz)=>{let m=0;for(let d=300;d<=dmax;d+=300){for(const lo of[-250,0,250]){const x=p.x+dx*d-dz*lo,z=p.z+dz*d+dx*lo;if((ap.appr||st.gt)&&(rwAt(x,z,600)||platAt(x,z,400)))continue;
   const h=obsH(x,z);if(ap.appr&&h<rq.rw.el+25)continue;let yp=p.y+v.y/gs*d;if(rq){if(rq.h-rq.gs>-60)yp=Math.max(yp,rq.rw.el+HG+Math.max(0,rq.d-d)*.0524)}else if(v.y<0)yp=Math.max(yp,Math.min(p.y,ap.altT));const e=(h+clr+HG-yp)/d;if(e>m)m=e}}return m};
 if(rq&&Math.abs(rq.x)<250&&rq.h-rq.gs>-60){ap.taOn=0;ap.taH=null;return null}
 const e=ex(v.x/gs,v.z/gs),now=performance.now();if(e<=0){ap.taOn=0;return ap.taH!=null&&now<ap.taHT?{ex:0,vs:0,h:ap.taH}:null}
 if(!ap.taOn)toast('지형·장애물 회피 — AP 상승/우회','w');ap.taOn=1;let h=null;
 if(e>.06&&!ap.appr){let bo=0,be=e;for(const o of[30,-30,60,-60,90,-90,135,-135]){const r=((Math.atan2(v.x,-v.z)*57.2958+o)*Math.PI/180),e2=ex(Math.sin(r),-Math.cos(r));if(e2<be*.6&&e2<be){be=e2;bo=o;if(e2<.03)break}}
  if(bo){h=((Math.atan2(v.x,-v.z)*57.2958+bo)%360+360)%360;ap.taH=h;ap.taHT=now+5000}}
 if(h==null&&ap.taH!=null&&now<ap.taHT)h=ap.taH;
 return{ex:e,vs:cl(v.y+e*gs*1.25+1.5,2,13),h}}
function apprStart(){reset(1);const rw=RW[st.tgt],z=rw.z+rw.len/2+4000;P.position.set(rw.x+60,rw.el+HG+4300*.0524,z);P.quaternion.set(0,0,0,1);cq.copy(P.quaternion);st.v.set(0,-3.7,-72);st.ias=70;st.gt=st.gd=1;gearG.visible=true;st.flap=st.fp=3;st.thr=.4;routeSet();appr()}
/* 음성 안내: 영어 음성 자동 선택 + 표준 항공 콜아웃, 없으면 한국어 폴백 */
const VO={v:null,ko:false,ready:false,last:0,pick(){const L=window.speechSynthesis&&speechSynthesis.getVoices()||[];if(!L.length)return;
  const sc=v=>{const n=(v.name+' '+v.voiceURI).toLowerCase();let s=0;if(/^en[-_]us/i.test(v.lang))s+=30;else if(/^en/i.test(v.lang))s+=18;else return -1;
   if(/natural|neural|online/.test(n))s+=60;if(/google us english|google uk english male/.test(n))s+=45;if(/samantha|alex|daniel|aaron|nicky|evan|zira|david|mark|guy|aria|jenny/.test(n))s+=28;
   if(/enhanced|premium/.test(n))s+=25;if(/espeak|festival|robot|compact|novelty|bad news|bubbles|whisper|zarvox|trinoids|cellos|boing|organ|bells|good news|jester|hysterical|albert|fred|junior|kathy|ralph|superstar/.test(n))s-=80;if(v.localService)s+=4;return s};
  let best=null,bs=-1;L.forEach(v=>{const x=sc(v);if(x>bs){bs=x;best=v}});
  if(best&&bs>=0){this.v=best;this.ko=false}else{const k=L.find(v=>/^ko/i.test(v.lang));this.v=k||null;this.ko=!!k}this.ready=true}};
if(window.speechSynthesis){VO.pick();speechSynthesis.onvoiceschanged=()=>VO.pick()}
const KO={'Stall, stall':'실속, 실속','Pull up':'기수를 올려','Terrain':'지형 주의','Too low, gear':'고도 낮음, 기어','Rotate':'로테이트','Minimums':'최저 고도','Sink rate':'침강률 과다','Bank angle':'뱅크 각도','Glideslope':'글라이드슬로프','Retard':'스로틀 감소','Overspeed':'과속'};
const WORDS={1000:'One thousand',500:'Five hundred',100:'One hundred',50:'Fifty',40:'Forty',30:'Thirty',20:'Twenty',10:'Ten'};
const said={};
function say(t,gap=4000,pr=1,o){const n=performance.now();if(snd.mute||!window.speechSynthesis||!snd.ok||n-(said[t]||-1e9)<gap)return;
 if(!VO.ready)VO.pick();const ss=speechSynthesis;if(ss.speaking||ss.pending){if(pr<2)return;ss.cancel()}
 said[t]=n;let x=/^\d+$/.test(t)?(WORDS[t]||t):t;if(VO.ko&&KO[x])x=KO[x];
 const u=new SpeechSynthesisUtterance(x);if(VO.v){u.voice=VO.v;u.lang=VO.v.lang}else u.lang='en-US';
 u.rate=VO.ko?1.05:.92;u.pitch=.85;u.volume=1;
 if(o){if(o.voice){u.voice=o.voice;u.lang=o.voice.lang}if(o.rate)u.rate=o.rate;if(o.pitch)u.pitch=o.pitch;if(o.onend)u.onend=u.onerror=o.onend} // 선택 인자 o: ATC 관제소별 음성 (기존 호출은 영향 없음)
 ss.speak(u);return true}
function brgTo(){const rw=RW[st.tgt],tg=CFG.free?null:st.pax?(!st.air?tgGate():null):(BK&&!BK.on?bkTarget():null),dx=(tg||rw).x-P.position.x,dz=(tg||rw).z-P.position.z;return{d:Math.hypot(dx,dz),b:(Math.atan2(dx,-dz)*57.2958+360)%360}}
function apTo(){ap.hdgT=Math.round(brgTo().b/5)*5%360;toast(ap.on?'AP 방향 → '+RW[st.tgt].sn:'방향 목표만 설정 (AP 켜면 현재 방향으로 재설정)',ap.on?'g':'')}
function ffT(){ff=ff==1?2:ff==2?4:1;if(ff>1&&slow)slowT();$('tbff').classList.toggle('on',ff>1);$('tbff').textContent=ff>1?ff+'x':'';toast(ff>1?'빨리감기 '+ff+'x':'정상 속도')}
function slowT(){if(!slow&&ff>1){ff=1;$('tbff').classList.remove('on');$('tbff').textContent=''}slow^=1;$('sm').style.display=slow?'block':'none';$('tbs').classList.toggle('on',!!slow);toast(slow?'슬로모션 0.25x':'정상 속도')}
function muteT(){snd.init();snd.setMute(!snd.mute);$('tbm').textContent='';$('tbm').dataset.ic=snd.mute?'mute':'snd';$('tbm').classList.toggle('mt',!!snd.mute)}
function ejectBtn(){if(st.dead||st.ej)return;const n=performance.now();if(n-st.ejArm>2200){st.ejArm=n;toast('비상탈출 — 2초 안에 한 번 더 누르면 사출','w');return}
 st.ej=1;ap.on=0;st.assist=0;const o=makePilot();
 P.updateMatrixWorld(true);o.position.copy(P.localToWorld(new V3(0,2.1,-13)));o.quaternion.copy(P.quaternion);S.add(o);const up=new V3(0,1,0).applyQuaternion(P.quaternion);
 pil={o,v:st.v.clone().multiplyScalar(.6).addScaledVector(up,32),t:0,ch:0};cm=3;toast('사출! 좌석 로켓 점화','w')}
function destroyPart(k){snd.init();if(k=='e0')killEng(0);else if(k=='e1')killEng(1);else if(k=='w0')killWing(0);else if(k=='w1')killWing(1);else if(k=='t')killTail();else if(k=='f')crash('기체 폭발')}

/* ===================== 물리 ===================== */
/* 지상 속도 제한(실제 운항 관행): 유도로 30kt · 계류장 15kt · 스탠드 접근 5kt */
function txLim(p){let d=1e9;for(const g of GS){const q=Math.hypot(p.x-g.x,p.z-g.z);if(q<d)d=q}return d<45?2.6:d<130?7.7:15.4}
function step(dt){
 if(st.dead)return;const p=P.position,v=st.v,at=att();
 const gh=Math.max(0,terrain(p.x,p.z)),down=st.gd>.8,H=down?HG:HB,agl=p.y-gh-H;
 const tn=performance.now()/1000,wk=cl((agl-10)/150,0,1),va=v.clone().sub(window.WX?WX.vec(T3,p,tn,agl,wk):T3.set(5+Math.sin(tn*.7)*1.5+Math.sin(tn*2.3),Math.sin(tn*1.9)*.8,Math.sin(tn*1.1)).multiplyScalar(wk)),spd=Math.max(va.length(),.1),m=EM+st.fuel+(st.pax|0)*95;
 st.fp+=cl(st.flap-st.fp,-dt*.25,dt*.25);st.sp+=cl(st.spl/3-st.sp,-dt*2,dt*2);if(agl>3)st.rev=0;
 const f=Vf.set(0,0,-1).applyQuaternion(P.quaternion),u=Vu.set(0,1,0).applyQuaternion(P.quaternion),r=Vr.set(1,0,0).applyQuaternion(P.quaternion);
 const I=inp();if(ap.on){const gp=gyro.enabled?gyro.p:0,gr=gyro.enabled?gyro.r:0,key=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(k=>K[k])||(dr.on&&cm!==2&&Math.max(Math.abs(dr.x),Math.abs(dr.y))>.15);
  ap.gy=Math.max(Math.abs(gp),Math.abs(gr))>.45?(ap.gy||0)+dt:0;
  ap.ky=key?(ap.ky||0)+dt:0;if(ap.ky>.5||ap.gy>.5)apOff('AP 해제 — 수동 조종');else if(st.stall)apOff('AP 해제 — 실속! 직접 회복해')}
 let tg={p:0,r:0,y:0},ta=null;
 if(ap.navArm&&st.air&&agl>25){ap.navArm=0;apNavT()}
 if(ap.on&&!ap.appr&&ap.nav)lnav(p,at);
 if(ap.on){ta=apTA(p,v,at);if(ta&&ap.appr&&ta.ex>0){ap.appr=0;ap.vs=0;ap.altT=p.y+250;ap.hdgT=ta.h!=null?ta.h:at.hd;goAround('지형·장애물 — 접근 중단, 복행')}}
 if(ap.on&&ap.appr){const q=ils(),gsp=Math.max(30,Math.hypot(v.x,v.z)),trk=Math.atan2(v.x,-v.z)*57.2958,drift=((trk-at.hd+540)%360)-180,ax=Math.abs(q.x);
  ap.xi=0;
  /* 접근 속도: 기종·현재 무게의 착륙 형상 실속속도 x1.3 (먼 거리에서는 +5m/s 에서 서서히 줄임). 고정 70 m/s 가 아님 */
  const vs0=Math.sqrt(2*(EM+st.fuel+(st.pax|0)*95)*G/(1.225*WA*2.3)),vrf=cl(vs0*1.3,48,85),eg=q.h-q.gs;
  /* 중심선: 단거리에서는 가로 이동 명령 각도를 제한(짧은 최종에서 급선회 방지) */
  const lim=cl(q.d/250,6,30),want=cl(-q.x*.05,-lim,lim);ap.hdgT=(want-cl(drift,-15,15)+360)%360;
  ap.spdT=q.h<15?vrf-3:vrf+cl((q.h-30)/60,0,1)*5;
  /* 글라이드슬로프: 비례 + 적분(맞바람·뒷바람으로 계속 쌓이는 오차 제거), 15m 이하는 부드러운 플레어 */
  ap.gi=q.h<40?(ap.gi||0):cl((ap.gi||0)+(-eg)*.004*dt,-1.5,1.5);
  ap.vs=q.h<15?-(.7+q.h*.16):cl(-gsp*.0524-eg*.12+ap.gi,-7,2);
  /* 불안정 접근: 낮은 고도에서 활공각 이탈이 크면 복행 */
  if(q.h<70&&q.h>20&&Math.abs(eg)>50){ap.appr=0;ap.altT=p.y+300;ap.hdgT=0;ap.vs=0;goAround('불안정 접근 — 복행')}
  if(q.h<60&&q.h>15&&ax>q.rw.w*.45){ap.appr=0;ap.altT=p.y+300;ap.hdgT=0;ap.vs=0;goAround('ILS 이탈 — 복행')}}
 if(ap.on&&ap.vsOn&&!ap.appr&&((ap.vsSel>.3&&p.y>=ap.altT-15)||(ap.vsSel<-.3&&p.y<=ap.altT+15)))ap.vsOn=0;
 if(ap.on){const gam=Math.asin(cl(v.y/spd,-1,1)),vsT=apVs((ta&&ta.ex>0)?ta.vs:ap.appr?ap.vs:ap.vsOn?ap.vsSel:cl((ap.altT-p.y)*.1,ap.exp?-12:-7,ap.exp?14:9),!!(ta&&ta.ex>0)||!!ap.appr,dt,v.y),gt=Math.asin(cl(vsT/spd,-.3,.3));ap.i=cl(ap.i+(gt-gam)*.3*dt,-.3,.3);tg.p=cl(2*(gt-gam)+ap.i+.8*(1/Math.max(.5,Math.cos(at.bk))-1),-1,1);/* 선회 중 양력 손실 보상(경사 25도 약 +.08) */
  {const nw=performance.now(),dh=ap.hp==null||nw-ap.hpt>300?0:((at.hd-ap.hp+540)%360)-180;ap.hr=(ap.hr||0)+((dh/Math.max(dt,.001))-(ap.hr||0))*Math.min(1,dt*3);ap.hp=at.hd;ap.hpt=nw}/* 방향 변화율(도/초, 완화) — 목표 방향 직전 경사를 미리 줄임 */
  const he=(((ta&&ta.h!=null?ta.h:ap.hdgT+(window.FlightPath?FlightPath.wcaAppr():0))-at.hd+540)%360)-180,ffb=(ta&&ta.h!=null||!window.FlightPath?0:FlightPath.ff()),bt=cl(he*.8+ffb-(ffb?0:2.5*ap.hr),-(ffb?25:28),ffb?25:28);tg.r=cl((bt-at.bk*57.3)*.06,-1,1);
  if(st.ps===null)st.ps=spd;const ac=(spd-st.ps)/Math.max(dt,.001);st.ps=spd;st.sa+=(ac-st.sa)*Math.min(1,dt*2);if(!ap.noAt)st.thr+=(cl(.2+.05*((ap.nav&&ap.cap?Math.min(ap.spdT,ap.cap):ap.spdT)-st.ias)-.25*st.sa+(ap.appr?0:vsT*.012),0,1)-st.thr)*dt;if(ap.appr&&agl<8)st.thr=Math.max(0,st.thr-dt);if(ta&&ta.ex>0)st.thr+=(1-st.thr)*Math.min(1,dt*2)}
 else if(!st.ej){tg=I;if(K.KeyR||K.ShiftLeft||K.ShiftRight)st.thr=Math.min(1,st.thr+dt*.35);if(K.KeyF||K.ControlLeft||K.ControlRight)st.thr=Math.max(0,st.thr-dt*.35)}
 if(st.roll){const q=ils(),hd=((at.hd+180)%360)-180;tg.y=cl((cl(-q.x*.5,-6,6)-hd)*.12-v.x*.01,-1,1);if(spd<30){st.rev=0;st.thr=0}if(spd<2||I.y||st.air)st.roll=0}
 const k6=Math.min(1,dt*6);ctl.p+=(tg.p-ctl.p)*k6;ctl.r+=(tg.r-ctl.r)*k6;ctl.y+=((st.ej?0:st.roll?tg.y:I.y)-ctl.y)*k6;
 // 엔진
 const th=[0,0];for(let i=0;i<2;i++){if(EW[i]<=0)st.cut[i]=1;const dead=st.cut[i]||!ew(i),t2=dead?0:(.2+.8*cl(st.thr+st.td[i],0,1))*(st.fire[i]>.6?.5:1);st.n1[i]+=(t2-st.n1[i])*Math.min(1,dt*(t2>st.n1[i]?.16:.28));th[i]=Math.max(0,(st.n1[i]-.2)/.8)}
 for(let i=0;i<2;i++){if(st.fire[i]>0){if(!st.cut[i])st.fire[i]=Math.min(1,st.fire[i]+dt*.045);else st.fire[i]=Math.max(.001,st.fire[i]-dt*.008);
  if(st.fire[i]>=1){st.ft[i]+=dt;if(st.ft[i]>9){toast('화재로 날개 구조 파손!','w');killWing(i)}}else st.ft[i]=0}}
 if(st.fsys){st.fuel=Math.max(0,st.fuel-FB*((st.cut[0]?0:EW[0]*(.05+1.1*th[0]))+(st.cut[1]?0:EW[1]*(.05+1.1*th[1])))*dt);if(!st.fuel&&!(st.cut[0]&&st.cut[1])){st.cut=[1,1];toast('연료 고갈 — 엔진 정지!','w')}}
 // 공력
 const rho=1.225*Math.exp(-Math.max(p.y,0)/8500),qd=.5*rho*spd*spd,vf=va.dot(f),vu=va.dot(u),vr=va.dot(r),al=Math.atan2(-vu,Math.max(vf,1)),be=Math.atan2(vr,Math.max(vf,1)),fi=Math.floor(st.fp),c0=.2+FL[fi]+(FL[Math.min(3,fi+1)]-FL[fi])*(st.fp-fi),lw=(st.wing[0]?.5:.1)+(st.wing[1]?.5:.1);
 let CL=c0+5*al;if(al>.3)CL=c0+1.5-7*(al-.3);if(al<-.25)CL=c0-1.25+2.5*(al+.25);const gndNow=p.y<gh+H+.6;CL=cl(CL,-.9,2.3)*lw*(1-(gndNow?.85:.35)*st.sp);st.ias=spd*Math.sqrt(rho/1.225);const ge=Math.pow(16*Math.max(agl+3,3)/32,2),gk=ge/(1+ge);st.stall=al>.3&&spd>25&&agl>8;
 const CD=CD0+CDI*CL*CL*gk+st.sp*.15+st.gd*.02+st.fp*.012+Math.pow(Math.max(0,spd/(340.3-.0045*Math.min(p.y,11000))-.8)/.1,2)*.05+(2-st.wing[0]-st.wing[1])*.03+(st.tail?0:.02);
 const mach=spd/(340.3-.0045*Math.min(Math.max(p.y,0),11000)),Tt=(th[0]*EW[0]+th[1]*EW[1])*TT*Math.pow(rho/1.225,.75)*(1-TMK*Math.min(mach,.85));
 st.gT=cl(qd*WA*CL/m/G,-1.5,4);
 AC.set(0,-G,0).addScaledVector(Ld.copy(u).addScaledVector(va,-u.dot(va)/(spd*spd)).normalize(),qd*WA*CL/m).addScaledVector(f,Tt*(st.rev?-.4:1)/m).addScaledVector(va,-qd*WA*CD/m/spd).addScaledVector(r,-qd*WA*.9*be/m);
 if(gndNow&&st.ias<VR&&AC.y>0)AC.y=0;v.addScaledVector(AC,dt);if(gndNow&&st.ias<VR&&v.y>0)v.y=0;p.addScaledVector(v,dt);
 // 회전
 const eff=cl(st.ias/85,0,1.3),ef=st.tail?1:.12,gnd=p.y<gh+H+.6,sf=gnd?0:Math.min(1,spd/60)*st.tail,atr=cl((m*G/Math.max(qd*WA,1)-c0)/5,-.1,.25);
 let pt=cl(ctl.p+st.trim,-1,1)*.5*eff*ef-(al-atr)*1.3*sf+(st.tail?0:-.22+Math.sin(performance.now()/700)*.15);if(gnd&&st.ias<VR&&pt>0)pt=0;
 if(st.stall){shake=Math.max(shake,.1);st.wd=(st.wd||0)+(Math.sin(performance.now()/340)*.3-(st.wd||0))*dt*2}else st.wd=(st.wd||0)*Math.exp(-dt*2);
 const onG=gnd&&!st.air,rl=onG?0:-ctl.r*.7*Math.max(eff,.3)+(st.stall?st.wd*.35:0)+be*.7*sf+((st.assist&&!ap.on&&!tg.r&&!st.ej&&!gnd&&Math.abs(at.bk)<.6)?at.bk*.5:0)+(st.wing[0]?0:1.1)-(st.wing[1]?0:1.1);
 const yw=-ctl.y*.25*eff*ef+ctl.r*.04*eff*sf-be*1.5*sf-(th[0]*EW[0]*EA[0]-th[1]*EW[1]*EA[1])*.1-(onG?cl(ctl.y+ctl.r*.9,-1,1)*.5*Math.min(1,spd/5)*(spd>45?Math.max(.25,1-(spd-45)/70):1):(gnd?(ctl.y+ctl.r*.7)*.45*Math.min(1,spd/12):0));
 st.wp+=(pt-st.wp)*Math.min(1,dt*2);st.wr+=(rl-st.wr)*Math.min(1,dt*2.4);st.wy+=(yw-st.wy)*Math.min(1,dt*3);
 P.quaternion.multiply(new QT().setFromEuler(new THREE.Euler(st.wp*dt,st.wy*dt,st.wr*dt))).normalize();
 if(p.y>st.maxAlt)st.maxAlt=p.y;
 if(hitCity(p))return crash('건물에 충돌했다');
 // 지면
 const gy=gh+H;if(!st.air&&(agl>4||(agl>.3&&v.y>.1&&st.ias>=VR*.8))){st.air=true;st.landed=null;routeSet();if(!st.hasTO){st.hasTO=1;toast('이륙 성공! G로 기어를 올릴 수 있다','g')}}
 if(p.y<=gy){
  let bnc=0;const sink=-v.y,a1=att(),bk=Math.abs(a1.bk*57.3),rwy=rwAt(p.x,p.z,LAND.rwMargin),onRw=!!rwy;
  if(terrain(p.x,p.z)<=.05){p.y=gy;splash(p,2.2);return crash('바다에 추락했다')}
  if(st.air){
   const sMax=down?LAND.sinkDown:LAND.sinkBelly,oS=down?LAND.offSink:LAND.offSinkBelly,oV=down?LAND.offSpd:LAND.offSpdBelly;
   if(sink>sMax||bk>LAND.bank||a1.pi<LAND.nose||(!onRw&&(sink>oS||spd>oV))){
    return crash(sink>sMax?'착지 충격 과다 (하강률 '+Math.round(sink*196.85)+'fpm)':bk>LAND.bank?'기울어진 채 착지':a1.pi<LAND.nose?'기수부터 접지':spd>oV+10?'지형(산)에 고속 충돌':'비상착륙 실패 (충격 과다)')}
   if(ap.on&&ap.appr){st.roll=1;st.brake=st.rev=1;st.spl=3;st.thr=.5}
   for(const w of st.sus)w.v+=sink*.8;st.gv-=sink*4;tireSmoke(8+(sink*3|0),Math.min(2.2,.7+sink*.18));
   st.air=false;bnc=sink>1.8&&!st.spl?Math.min(sink*.2,1.1):0;ap.on=ap.appr=0;ap.navArm=0;st.sink=sink;snd.touch(sink/10);em(new V3(p.x,gy-H+.6,p.z),rv(6).add(new V3(0,4,0)),1.5,rnd(8,14),0);
   const emg=st.cut[0]||st.cut[1]||!st.tail||!st.wing[0]||!st.wing[1],perfect=sink<=3.2&&bk<=6&&onRw&&Math.abs(p.x-rwy.x)<rwy.w*.3;
   const ti=onRw?(emg?(perfect?'기적의 비상 착륙 성공!':'착륙 성공'):perfect?'완벽한 착륙!':sink>3.5?'거친 착륙':'착륙 성공'):'비상착륙 성공';
   const lf=apD(apIx(p.x,p.z)).fee;if(onRw&&!CFG.free&&st.pax){MONEY-=lf;LED.fee+=lf;sv()}st.landed={t:ti,d:(onRw?rwy.name+'에 접지했다. '+(!CFG.free&&st.pax?'착륙료 -$'+lf.toLocaleString()+'. ':''):'활주로 밖에 비상착륙했다. ')+(emg?'손상된 기체를 끝까지 제어해 냈다. ':'')+(down?'':'(동체 착륙) '),tone:perfect?'g':'y',shown:0};
   toast(ti+' · 하강률 '+Math.round(sink*196.85)+'fpm — B로 브레이크',perfect?'g':'w')}
  p.y=gy;if(v.y<0)v.y=bnc;
  const fh=Vh.set(f.x,0,f.z).normalize(),vF=v.x*fh.x+v.z*fh.z,txl=(!onRw&&pvAt(p.x,p.z))?txLim(p):0,sx=v.x-fh.x*vF,sz=v.z-fh.z*vF,vh0=Math.hypot(v.x,v.z),idleT=(th[0]+th[1])<.06,rest=idleT&&vh0<2.5,stl=idleT&&vh0<.35,kk=Math.exp(-dt*(rest?20:down?8:1.5)),dec=(.025*G+(txl&&vF>txl?(vF-txl)*1.2+.5:0)+(st.brake?.45*G:0)+(down?0:.5*G)+(onRw||pvAt(p.x,p.z)?0:.08*G)+(rest?.3*G:0))*dt,nf=vF>0?Math.max(0,vF-dec):Math.min(0,vF+dec);
  v.set(fh.x*nf+sx*kk,0,fh.z*nf+sz*kk);E.setFromQuaternion(P.quaternion,'YXZ');E.z*=Math.exp(-dt*4);if(E.x<0||spd<55)E.x*=Math.exp(-dt*3);if(E.x>.19&&!st.ts){st.ts=1;toast('꼬리 접촉 위험! 기수를 너무 높이 들었다','w')}if(E.x<.12)st.ts=0;E.x=Math.min(E.x,.2);if(stl){E.x*=Math.exp(-dt*10);E.z*=Math.exp(-dt*10);if(Math.abs(E.x)<2e-4)E.x=0;if(Math.abs(E.z)<2e-4)E.z=0}P.quaternion.setFromEuler(E);if(stl&&!st.ej){v.set(0,0,0);st.wp=st.wr=st.wy=0}
  if(!down&&spd>8)for(let k=0;k<2;k++)em(P.position.clone().add(new V3(rnd(-2,2),-H+.4,rnd(-3,6))),rv(6).add(new V3(0,4,0)),.4,rnd(1,2.5),1);
  if(!onRw&&!pvAt(p.x,p.z)&&spd>(down?LAND.rollOff:LAND.rollOffBelly))return crash('활주로를 이탈해 고속으로 충돌했다');
  if(st.landed&&!st.landed.shown&&spd<1.5){st.landed.shown=1;msg(st.landed.t,st.landed.d,st.landed.tone)}}
}

/* ===================== 효과/잔해 ===================== */
function fx(dt){
 if(fl.intensity>.01)fl.intensity*=Math.exp(-dt*2.5);if(shake>.005)shake=Math.max(0,shake-dt*2.4);
 if(!st.dead){P.updateMatrixWorld(true);
  if(APU.n>.02&&GFX!='low'&&!(cm==1&&!st.dead)&&typeof R.copyFramebufferToTexture=='function'){if(!HZ)hazeInit();if(!HZ.bad){const u=HZ.mat.uniforms,m=HZ.m;fus.localToWorld(HZ.p.set(0,.1,10.95));HZ.d.set(0,0,1).transformDirection(fus.matrixWorld);m.position.copy(HZ.p).addScaledVector(HZ.d,1.3);m.position.y+=.35;m.quaternion.copy(C.quaternion);m.scale.set(2.4,2.4,1);const dist=m.position.distanceTo(C.position),pxm=R.domElement.height/(2*Math.max(1,dist)*Math.tan(C.fov*Math.PI/360));m.visible=dist<300;u.uPx.value=cl(.05*pxm,1,16);u.uFade.value=cl(APU.n,0,1);u.uTime.value=performance.now()/1000}}else if(HZ)HZ.m.visible=false;
  for(let i=0;i<2;i++){const f=st.fire[i];const ek=f>0&&ew(i)?engPick(i):-1;if(ek>=0){engO[ek].g.getWorldPosition(T1);for(let k=0;k<Math.ceil(f*3);k++)em(T1.clone().add(rv(.8)),st.v.clone().multiplyScalar(.08).add(new V3(rnd(-2,2),rnd(0,3),rnd(-2,2))),rnd(.5,1),rnd(2,4)*(.6+f),1);em(T1,st.v.clone().multiplyScalar(.05).add(new V3(0,2,0)),rnd(2,3.5),rnd(4,8),0)}}
  for(const k of['w0','w1','t'])if(stump[k].visible&&Math.random()<.7){stump[k].getWorldPosition(T2);em(T2,st.v.clone().multiplyScalar(.05).add(new V3(0,3,0)),rnd(.4,.8),rnd(3,6),1);em(T2,st.v.clone().multiplyScalar(.05).add(new V3(0,3,0)),rnd(2,3.5),rnd(6,12),0)}}
 for(const q of PT){if(q.life<=0)continue;q.life-=dt;if(q.life<=0){q.s.visible=false;continue}const a=q.life/q.max,m=q.s.material;
  q.v.y-=q.g*dt;q.v.multiplyScalar(Math.max(0,1-dt*q.d));q.s.position.addScaledVector(q.v,dt);
  partLook(q,a,dt);
  }
 for(let i=SWV.length-1;i>=0;i--){const s=SWV[i];s.life-=dt;if(s.life<=0){S.remove(s.m);s.m.material.dispose();SWV.splice(i,1);continue}s.m.scale.addScalar(s.sp*dt);if(!s.flat)s.m.lookAt(C.position);s.m.material.opacity=s.life/s.max*.8}
 let ax=0,ay=0,az=0,n=0;
 for(let i=DB.length-1;i>=0;i--){const d=DB[i];d.t+=dt;const o=d.o;if(d.t>45&&!d.keep){S.remove(o);DB.splice(i,1);try{resFree([o])}catch(e){}continue}
  const ht=terrain(o.position.x,o.position.z),gh2=Math.max(0,ht),gnd=o.position.y<=gh2+.8&&d.v.y<=0;
  if(n<6){ax+=o.position.x;ay+=o.position.y;az+=o.position.z;n++}
  if(!gnd){d.v.y-=9.81*dt;d.v.multiplyScalar(1-dt*.08);o.position.addScaledVector(d.v,dt);o.rotation.x+=d.w.x*dt;o.rotation.y+=d.w.y*dt;o.rotation.z+=d.w.z*dt;
   if(o.position.y<=gh2+.8){o.position.y=gh2+.8;if(!d.hit&&-d.v.y>10){d.hit=1;if(ht<=.05){splash(o.position,d.sec*1.1);d.burn=0}else boom(o.position,d.sec,ZERO)}d.v.y=Math.abs(d.v.y)*.15;d.v.x*=.5;d.v.z*=.5;d.w.multiplyScalar(.3)}}
  else{d.v.multiplyScalar(Math.exp(-dt*2));o.position.addScaledVector(d.v,dt);o.position.y=gh2+.8}
  if(d.burn&&(d.keep?WF.i>.02:d.t<30)&&Math.random()<(d.keep?.4*Math.min(1,WF.i+.2):.4)){em(o.position.clone().add(rv(1.5)),new V3(rnd(-1,1),rnd(1,4),rnd(-1,1)),rnd(.5,1),rnd(3,6),1);if(Math.random()<.6)em(o.position,new V3(0,3,0),rnd(2,4),rnd(6,12),0)}}
 if(st.dead&&n)wreck.lerp(T1.set(ax/n,ay/n,az/n),Math.min(1,dt*4));
 if(pil){const pl=pil;pl.t+=dt;const o=pl.o,pg=Math.max(0,terrain(o.position.x,o.position.z));
  if(!pl.ch){pl.v.y-=G*dt;if(pl.t<.7)for(let k=0;k<3;k++)em(o.position,new V3(rnd(-2,2),-12,rnd(-2,2)),.5,rnd(2,4),1);
   if(pl.t>2.2&&!pl.d){pl.d=1;if(o.position.y-pg>25){pl.ch=1;const c=makeChute();c.scale.setScalar(.1);o.add(c);pl.c=c;pilotPose(o,1);toast('낙하산 전개!','g')}else toast('고도 부족 — 낙하산이 펴지지 않았다','w')}}
  else{pl.v.y+=(-5.5-pl.v.y)*Math.min(1,dt*1.5);pl.v.x*=Math.exp(-dt*.5);pl.v.z*=Math.exp(-dt*.5);pl.c.scale.setScalar(Math.min(1,pl.c.scale.x+dt));o.quaternion.slerp(UPQ,Math.min(1,dt*1.2))}
  o.position.addScaledVector(pl.v,dt);
  if(o.position.y<=pg&&!pl.end){pl.end=1;o.position.y=pg;pl.v.set(0,0,0);const w=terrain(o.position.x,o.position.z)<=.05;
   if(pl.ch)msg('탈출 성공',w?'바다에 착수했다. 구조를 기다리자.':'낙하산으로 무사히 착지했다.','g');else msg('탈출 실패','고도가 부족했다.','r')}}
}

/* ===================== 카메라 ===================== */
function camProj(f,n){if(n>=1)n=Math.max(1,Math.min(14,(C.position.y-3)*.02));if(Math.abs(C.fov-f)>.01||C.near!=n){C.fov=f;C.near=n;C.updateProjectionMatrix()}}
function fcT(){fc^=1;$('tbf').classList.toggle('on',!!fc);$('fcp').style.display=fc?'grid':'none';if(fc){const d=C.getWorldDirection(new V3());fcP.copy(C.position);fcY=Math.atan2(-d.x,-d.z);fcPt=Math.asin(cl(d.y,-1,1));toast('프리캠 — 드래그=시점, 버튼=이동, ＋/－·핀치=속도 (기체는 계속 비행)','g')}else{fcM.f=fcM.r=fcM.u=0;toast('프리캠 해제')}}
function fcU(dt){$('cp').style.display='none';if(!st.dead)fus.visible=true;if(CK)CK.G.visible=false;camProj(62,1);P.updateMatrixWorld(true);
 const cp=Math.cos(fcPt),v=fcS*dt,f=fcM.f*v,r=fcM.r*v;fcP.x+=-Math.sin(fcY)*cp*f+Math.cos(fcY)*r;fcP.z+=-Math.cos(fcY)*cp*f-Math.sin(fcY)*r;fcP.y+=Math.sin(fcPt)*f+fcM.u*v;
 const gy=Math.max(0,terrain(fcP.x,fcP.z))+2;if(fcP.y<gy)fcP.y=gy;C.position.copy(fcP);C.quaternion.copy(HQ.setFromEuler(HE.set(fcPt,fcY,0,'YXZ')));C.up.set(0,1,0)}
function camU(dt){if(fc){fcU(dt);return}
 if(pil&&cm==3){if(CK)CK.G.visible=false;camProj(62,1);C.position.copy(pil.o.position).add(T1.set(0,3.2,11).multiplyScalar(ZM.e));T2.copy(pil.o.position);T2.y+=pil.ch?3.2:1.3;C.lookAt(T2);return}
 if(cm==3)cm=0;const mode=st.dead?2:cm;if(mode==1&&ckF!=1){$('tb').classList.add('fold');$('tbc').textContent='▼'}ckF=mode;$('cp').style.display=mode==1&&!matchMedia('(pointer:fine)').matches?'block':'none';if(!st.dead)fus.visible=mode!=1;if(CK)CK.G.visible=mode==1;
 P.updateMatrixWorld(true);const foc=st.dead?wreck:P.position;
 if(mode==1){
  const asp=innerWidth/innerHeight;let fv=72;if(asp<1.25)fv=Math.min(98,2*Math.atan(Math.tan(33*Math.PI/180)*1.25/asp)*57.2958);
  fv=2*Math.atan(Math.tan(fv*Math.PI/360)/ZM.f)*57.2958;camProj(fv,.2);
  
  C.position.copy(P.localToWorld(T1.set(0,2.6,-13.25)));C.quaternion.copy(P.quaternion).multiply(HQ.setFromEuler(HE.set(LK.p-.12,LK.y,0,'YXZ')));{const tt=performance.now()*.001,sp=Math.min(1,st.v.length()/160),vb=(st.air?.0012:.0009)*sp;C.position.add(T1.set(Math.sin(tt*23)*vb+Math.sin(tt*9.1)*vb*.8,Math.sin(tt*31)*vb*1.3,0).applyQuaternion(C.quaternion));C.rotateZ(Math.sin(tt*.35)*.004*sp)}}
 else{
  camProj(62,1);
  if(mode==0){cq.slerp(P.quaternion,1-Math.exp(-dt*6));C.position.copy(T1.set(0,5.5,32).multiplyScalar(ZM.c).applyQuaternion(cq).add(P.position));C.up.set(0,1,0)}
  else{const d=st.dead?Math.max(orb.d,70):orb.d;C.position.set(Math.sin(orb.y)*Math.cos(orb.p),Math.sin(orb.p),Math.cos(orb.y)*Math.cos(orb.p)).multiplyScalar(d).add(foc)}
  const gy=Math.max(0,terrain(C.position.x,C.position.z))+2;if(C.position.y<gy)C.position.y=gy;
  if(mode==0)C.lookAt(T2.set(0,1.5,-40).applyQuaternion(cq).add(P.position));else C.lookAt(foc)}
 if(shake>.01){C.position.x+=(Math.random()-.5)*shake*1.6;C.position.y+=(Math.random()-.5)*shake*1.6;C.position.z+=(Math.random()-.5)*shake*1.6}
}


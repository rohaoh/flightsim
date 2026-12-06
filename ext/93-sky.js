/* ===== 하늘 · 입체 구름 · 날씨 연동 조명 =====
 1) 구름: 예전 납작한 스프라이트(카메라 쪽으로 도는 판) 대신 덩어리마다 수십 개의 부드러운 퍼프로 만든 입체 적운.
    퍼프마다 덩어리 중심 기준 노멀로 햇빛 음영(윗면 밝고 밑면 어두움, 해를 등지면 은빛 테두리), 거리 안개 적용.
    카메라 주변에서 끝없이 이어짐(타일 반복). 옛 구름 그룹은 숨김(삭제 아님).
 2) 구름 통과: 구름 속에 들어가면 시야가 하얗게 막히고(계기 비행) 가벼운 난기류. 빠져나오면 걷힘.
 3) 날씨(WXP) 연동: 맑음 = 드문 적운, 흐림 = 넓은 층운, 비/폭우 = 낮고 어두운 구름 밑면, 뇌우 = 거대한 적란운 탑, 눈 = 회색 층운.
    흐릴수록 햇빛·하늘색이 회색으로 가라앉고, 강수 시정만큼 안개가 짙어짐.
 4) 하늘 돔: 디더링으로 색 띠(판이 이어진 듯한 경계) 제거, 돔 분할 증가. 태양 광륜(지형에 가려지면 숨김).
 ?nosky 로 끄기. */
(function(){'use strict';
if(/[?&]nosky/.test(location.search)||typeof dome==='undefined'||!dome)return;
const MOB=matchMedia('(pointer:coarse)').matches,LOWG=typeof GFX!=='undefined'&&GFX==='low';
const U=dome.userData.U;
/* ---- 하늘 돔: 디더링 + 고분할 ---- */
try{const m=dome.material;m.fragmentShader=m.fragmentShader.replace(/gl_FragColor=vec4\(c,1\.\);\}\s*$/,'c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;gl_FragColor=vec4(c,1.);}');m.needsUpdate=true;
 dome.geometry.dispose();dome.geometry=new THREE.SphereGeometry(14000,128,72)}catch(e){console.warn('[sky] dome',e)}

/* ---- 날씨 프리셋 ---- */
const WP={CLR:{cov:.32,base:1050,th:420,w:900,dark:0,ov:0,st:0},CLD:{cov:.9,base:1250,th:650,w:1500,dark:.18,ov:.55,st:1},
 RA:{cov:.95,base:750,th:1100,w:1500,dark:.45,ov:.75,st:1},HRA:{cov:1,base:520,th:1500,w:1700,dark:.62,ov:.9,st:1},
 SN:{cov:.95,base:700,th:900,w:1600,dark:.32,ov:.8,st:1},TS:{cov:.82,base:620,th:4200,w:1500,dark:.7,ov:.85,st:0}};
const cur={cov:.32,base:1050,th:420,w:900,dark:0,ov:0,st:0};

/* ---- 퍼프 텍스처(fbm 둥근 덩어리) ---- */
const PT=(()=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),im=g.createImageData(n,n);
 const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,h=y-j,u=f*f*(3-2*f),v=h*h*(3-2*h);return(hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(x+.5)/n*2-1,dy=(y+.5)/n*2-1,r=Math.sqrt(dx*dx+dy*dy);let f=0,a=.5,fx=x/n*5,fy=y/n*5;for(let o=0;o<5;o++){f+=a*vn(fx,fy);fx*=2.03;fy*=2.03;a*=.5}
  const al=Math.max(0,Math.min(1,(1-r*r)*1.15-(1-f)*.75));const k=(y*n+x)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=Math.round(Math.pow(al,1.35)*255)}
 g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;return t})();

/* ---- 구름 덩어리 생성 ---- */
const TS=30000,NC=MOB?110:170,NPmin=MOB?10:14,NPmax=MOB?20:30;
const CL=[];let rs=(typeof SEED!=='undefined'?SEED:1)*9301%233280;const R0=()=>(rs=(rs*9301+49297)%233280)/233280;
for(let i=0;i<NC;i++){const c={x:R0()*TS,z:R0()*TS,rank:R0(),hv:.55+R0()*.45,wv:.6+R0()*.7,el:.8+R0()*.5,p:[]};
 const np=NPmin+Math.floor(R0()*(NPmax-NPmin));
 for(let k=0;k<np;k++){const a=R0()*6.283,rr=Math.pow(R0(),.6),ly=Math.pow(R0(),1.4)*(1-rr*.6);c.p.push({lx:Math.cos(a)*rr*.5*c.el,ly,lz:Math.sin(a)*rr*.5,s:.28+R0()*.22+(1-ly)*.12,seed:R0()})}
 CL.push(c)}
const NP=CL.reduce((s,c)=>s+c.p.length,0);
const base=new THREE.PlaneGeometry(1,1),geo=new THREE.InstancedBufferGeometry();geo.index=base.index;geo.setAttribute('position',base.attributes.position);geo.setAttribute('uv',base.attributes.uv);
const aC=new Float32Array(NP*4),aL=new Float32Array(NP*4);// aC: 덩어리 중심 xz(타일 좌표), rank, hv | aL: lx, ly, lz, size
const iC=new THREE.InstancedBufferAttribute(aC,4),iL=new THREE.InstancedBufferAttribute(aL,4);iC.setUsage(THREE.DynamicDrawUsage);iL.setUsage(THREE.DynamicDrawUsage);
geo.setAttribute('iC',iC);geo.setAttribute('iL',iL);geo.instanceCount=NP;
const CU={tex:{value:PT},uCam:{value:new THREE.Vector3()},uTile:{value:TS},uCov:{value:cur.cov},uBase:{value:cur.base},uTh:{value:cur.th},uW:{value:cur.w},uDark:{value:0},uSt:{value:0},
 sun:U.sun,sunCol:U.sunCol,top:U.top,hor:U.hor,night:U.night,fogC:{value:S.fog.color},fogN:{value:1800},fogF:{value:14000},uT:{value:0}};
const cmat=new THREE.ShaderMaterial({uniforms:CU,transparent:true,depthWrite:false,fog:false,
 vertexShader:`attribute vec4 iC,iL;uniform vec3 uCam;uniform float uTile,uCov,uBase,uTh,uW,uSt,uT;varying vec2 vUv;varying vec3 vN,vW;varying float vA,vH;
void main(){vUv=uv;vec2 c=uCam.xz+mod(iC.xy-uCam.xz+uTile*.5,uTile)-uTile*.5;
 float vis=smoothstep(iC.z-.06,iC.z+.02,uCov);
 float th=uTh*iC.w*mix(1.,.35,uSt),w=uW*mix(1.,1.9,uSt);
 vec3 lc=vec3(iL.x*w,iL.y*th,iL.z*w);
 vec3 ctr=vec3(c.x,uBase+iC.w*80.,c.y)+lc;
 float sz=iL.w*mix(w,max(w*.55,th*.9),.5)*vis*(1.+.04*sin(uT*.2+iL.x*9.));
 vec3 rgt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 float an=fract(iL.x*37.+iL.z*11.)*6.283;vec2 q=mat2(cos(an),-sin(an),sin(an),cos(an))*position.xy;
 vec3 wp=ctr+(rgt*q.x+up*q.y)*sz;vW=wp;
 vN=normalize(vec3(iL.x,(iL.y-.38)*.9,iL.z)+vec3(0.,.12,0.));vH=iL.y;
 float d=distance(wp,cameraPosition);vA=vis*smoothstep(sz*.25+8.,sz*.9+40.,d);
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:`uniform sampler2D tex;uniform vec3 sun,sunCol,top,hor,fogC;uniform float night,uDark,fogN,fogF;varying vec2 vUv;varying vec3 vN,vW;varying float vA,vH;
void main(){float a=texture2D(tex,vUv).a*vA;if(a<.004)discard;
 vec3 sn=normalize(sun);vec3 V=normalize(vW-cameraPosition);
 float ndl=dot(normalize(vN),sn)*.5+.5;float day=clamp(sn.y*2.5+.15,0.,1.);
 vec3 lit=mix(vec3(1.),sunCol,.25)*1.08;vec3 shd=mix(hor,top,.35)*.55+vec3(.07);
 float k=clamp(ndl*.75+vH*.35,0.,1.);vec3 col=mix(shd,lit,k);
 col*=mix(.55,1.,smoothstep(0.,.45,vH));
 float fw=pow(max(dot(V,sn),0.),10.);col+=sunCol*fw*(1.-a)*1.4*day;
 col=mix(col,col*vec3(.42,.45,.5),uDark*(1.-vH*.5));
 col=col*mix(1.,.06,night)+vec3(.01,.015,.03)*night;
 float d=distance(vW,cameraPosition);col=mix(col,fogC,smoothstep(fogN,fogF,d)*.9);
 a*=1.-smoothstep(fogF*.85,fogF*1.05,d);
 gl_FragColor=vec4(col,a*.95);}`});
const CM=new THREE.Mesh(geo,cmat);CM.frustumCulled=false;CM.renderOrder=2;S.add(CM);
const SKYC=window.SKYC={mesh:CM,cur,set:null,inside:0};
if(typeof clouds!=='undefined'&&clouds){clouds.visible=false;clouds.userData.replaced=1}

/* ---- 정렬(뒤 → 앞) ---- */
const ord=CL.map((c,i)=>i),cd=new Float32Array(NC);
function wrapC(c,cam){const h=TS*.5;let x=cam.x+(((c.x-cam.x+h)%TS)+TS)%TS-h,z=cam.z+(((c.z-cam.z+h)%TS)+TS)%TS-h;return[x,z]}
function sortFill(cam){for(let i=0;i<NC;i++){const[x,z]=wrapC(CL[i],cam),y=cur.base+CL[i].hv*80+cur.th*.4;cd[i]=(x-cam.x)**2+(y-cam.y)**2+(z-cam.z)**2}
 ord.sort((a,b)=>cd[b]-cd[a]);let o=0;
 for(const i of ord){const c=CL[i];for(const p of c.p){aC[o*4]=c.x;aC[o*4+1]=c.z;aC[o*4+2]=c.rank;aC[o*4+3]=c.hv;aL[o*4]=p.lx*c.wv;aL[o*4+1]=p.ly;aL[o*4+2]=p.lz*c.wv;aL[o*4+3]=p.s;o++}}
 iC.needsUpdate=iL.needsUpdate=true}

/* ---- 구름 속 판정 ---- */
const WO=document.createElement('div');WO.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;background:radial-gradient(ellipse at center,rgba(236,240,245,.82),rgba(214,220,228,.97))';document.body.appendChild(WO);
function insideD(cam){let best=0;const st2=cur.st,w=cur.w*(st2?1.9:1);
 for(let i=0;i<NC;i++){const c=CL[i];if(c.rank>cur.cov)continue;const[x,z]=wrapC(c,cam),th=cur.th*c.hv*(st2?.35:1),y0=cur.base+c.hv*80,
  dx=(cam.x-x)/(w*c.wv*.5*c.el),dz=(cam.z-z)/(w*c.wv*.5),dy=(cam.y-(y0+th*.42))/(th*.55);const d=dx*dx+dy*dy+dz*dz;if(d<1)best=Math.max(best,1-d)}
 return Math.min(1,best*1.6)}

/* ---- 날씨 → 하늘 톤 ---- */
const BS={top:new THREE.Vector3(),mid:new THREE.Vector3(),hor:new THREE.Vector3(),sc:new THREE.Vector3(),si:1,hi:.7,fog:new THREE.Color(),ok:0};
function grab(){BS.top.copy(U.top.value);BS.mid.copy(U.mid.value);BS.hor.copy(U.hor.value);BS.sc.copy(U.sunCol.value);BS.si=sunL.intensity;BS.hi=typeof hemi!=='undefined'?hemi.intensity:.7;BS.fog.copy(S.fog.color);BS.ok=1}
if(typeof skyTime==='function'){const _st=skyTime;skyTime=function(){const r=_st.apply(this,arguments);grab();return r}}
if(typeof setSky==='function'){const _ss=setSky;setSky=function(){const r=_ss.apply(this,arguments);grab();return r}}
if(typeof sky==='function'){const _s=sky;sky=function(){const r=_s.apply(this,arguments);grab();return r}}
const GR=new THREE.Vector3(),fogBase={n:S.fog.near,f:S.fog.far};
function tone(ov,dark,visKm){if(!BS.ok)grab();const lum=(BS.hor.x+BS.hor.y+BS.hor.z)/3;GR.set(lum,lum*1.01,lum*1.04);
 U.top.value.copy(BS.top).lerp(GR.clone().multiplyScalar(.85-dark*.3),ov);U.mid.value.copy(BS.mid).lerp(GR.clone().multiplyScalar(.92-dark*.3),ov);U.hor.value.copy(BS.hor).lerp(GR.clone().multiplyScalar(1-dark*.35),ov*.9);
 U.sunCol.value.copy(BS.sc).multiplyScalar(1-ov*.55);sunL.intensity=BS.si*(1-ov*.62);if(typeof hemi!=='undefined')hemi.intensity=BS.hi*(1+ov*.15);
 const fc=new THREE.Color(U.hor.value.x,U.hor.value.y,U.hor.value.z);S.fog.color.copy(BS.fog).lerp(fc,ov*.8);if(S.background&&S.background.isColor)S.background.copy(S.fog.color);
 return Math.min(fogBase.f,Math.max(600,visKm*1000*1.35))}

/* ---- 태양 광륜 ---- */
const GT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);
 gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.08,'rgba(255,250,235,.85)');gr.addColorStop(.25,'rgba(255,235,200,.22)');gr.addColorStop(1,'rgba(255,220,180,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
const GL=new THREE.Sprite(new THREE.SpriteMaterial({map:GT,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:true,fog:false,transparent:true,toneMapped:false}));GL.renderOrder=-5;S.add(GL);

/* ---- 매 프레임 ---- */
let fr=0,last=performance.now(),dens=0,turb=0;
const lerpP=(k,dt)=>{for(const n of['cov','base','th','w','dark','ov','st'])cur[n]+=(k[n]-cur[n])*Math.min(1,dt*.25)};
(function tick(){requestAnimationFrame(tick);const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
 if(typeof C==='undefined')return;
 try{let key='CLR',int=0,visKm=10;if(window.WXP&&WXP.here){const h=WXP.here();key=h.k;int=h.int;visKm=h.T.vis||10}
  lerpP(WP[key]||WP.CLR,dt);if(SKYC.force)Object.assign(cur,SKYC.force);
  CU.uCam.value.copy(C.position);CU.uCov.value=cur.cov;CU.uBase.value=cur.base;CU.uTh.value=cur.th;CU.uW.value=cur.w;CU.uDark.value=cur.dark;CU.uSt.value=cur.st;CU.uT.value=now/1000;
  U.cov.value=.35+cur.cov*.6;
  if((fr++%(MOB?14:8))===0)sortFill(C.position);
  const inMenu0=typeof inMenu!=='undefined'&&inMenu;
  // 구름 속
  const d0=inMenu0?0:insideD(C.position);dens+=(d0-dens)*Math.min(1,dt*(d0>dens?2.2:1.4));SKYC.inside=dens;
  WO.style.opacity=(dens*.92).toFixed(3);
  const fogF=tone(cur.ov,cur.dark,int>.02?visKm/Math.max(.35,int):10);
  S.fog.near=Math.min(fogBase.n,fogF*.12)*(1-dens*.95);S.fog.far=fogF*(1-dens*.96)+10;CU.fogN.value=S.fog.near;CU.fogF.value=Math.max(S.fog.far,3000);
  // 난기류(구름 속·뇌우)
  if(!inMenu0&&typeof st!=='undefined'&&st&&st.air&&!st.dead&&!st.ditch){const tb=dens*.9+(key==='TS'?int*1.2:0)+(key==='HRA'?int*.4:0);
   if(tb>.02){turb+=dt;st.v.y+=(Math.sin(turb*2.7)*.6+Math.sin(turb*6.1+1)*.4)*tb*dt*2.2;if(typeof shake!=='undefined')shake=Math.max(shake,tb*.05)}}
  // 태양 광륜
  const sd=typeof SUND!=='undefined'?SUND:new THREE.Vector3(.35,.84,.28);GL.position.copy(C.position).addScaledVector(sd,12500);
  const sv=Math.max(0,Math.min(1,(sd.y+.04)*8))*(1-cur.ov*.9)*(1-dens);GL.material.opacity=sv*(1-(U.night.value||0));GL.visible=GL.material.opacity>.01;
  const sc=U.sunCol.value;GL.material.color.setRGB(Math.min(1,sc.x*1.2+.2),Math.min(1,sc.y*1.2+.2),Math.min(1,sc.z*1.2+.2));GL.scale.setScalar(2600+900*(1-sd.y))}
 catch(e){if(!SKYC.err){SKYC.err=1;console.warn('[sky]',e)}}})();
sortFill({x:0,y:1000,z:0});
console.info('[sky] 입체 구름 '+NC+'덩어리 / '+NP+'퍼프');
})();

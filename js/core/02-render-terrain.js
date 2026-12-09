/* ===================== 렌더러/씬 ===================== */
/* 최적화: 값이 같은 textContent 재설정은 건너뜀 (HUD가 프레임마다 쓰던 DOM 갱신/리플로우 제거) */
(()=>{const d=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');if(!d||!d.set)return;Object.defineProperty(Node.prototype,'textContent',{get:d.get,configurable:true,enumerable:d.enumerable,set(v){if(this.nodeType===1){const n=this.firstChild,t=String(v==null?'':v);if(n?(n.nodeType===3&&!n.nextSibling&&n.data===t):t==='')return}d.set.call(this,v)}})})();
const R=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
R.debug.checkShaderErrors=false;let GLLOST=0;
R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();GLLOST=1;let d=document.getElementById('gllost');if(!d){d=document.createElement('button');d.id='gllost';d.style.cssText='position:fixed;left:50%;top:45%;transform:translate(-50%,-50%);z-index:100000;padding:14px 18px;justify-content:center';d.textContent='그래픽이 잠시 끊겼어요 · 복구 중… (계속 안 되면 눌러서 새로고침)';d.onclick=()=>location.reload();document.body.appendChild(d)}},false);
R.domElement.addEventListener('webglcontextrestored',()=>{GLLOST=0;const d=document.getElementById('gllost');if(d)d.remove()},false);
R.setPixelRatio(Math.min(devicePixelRatio||1,3));R.setSize(innerWidth,innerHeight);const MAXA=R.capabilities.getMaxAnisotropy();
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.physicallyCorrectLights=true;$('v').appendChild(R.domElement);
/* 같은 값의 textContent 재설정은 DOM 변경(스타일 재계산 유발)을 만들지 않게 건너뜀 — 결과 DOM 은 동일 */
{const d=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');if(d&&d.set&&d.get)Object.defineProperty(Node.prototype,'textContent',{configurable:true,enumerable:d.enumerable,get:d.get,set(v){if(this.nodeType===1){const s=v==null?'':String(v),f=this.firstChild;if(f?(f.nodeType===3&&!f.nextSibling&&f.data===s):s==='')return}d.set.call(this,v)}})}
const DPR={L:[[Math.min(devicePixelRatio||1,3),4096]],lv:0,ema:16.7,cd:150,up:1500,upN:1,sinceUp:9999};
function DPRinit(mx,bs){DPR.L=[[mx,bs]];DPR.lv=0;R.setPixelRatio(mx);R.setSize(innerWidth,innerHeight)}
function DPRapply(){const q=DPR.L[DPR.lv],sz=q[1];R.setPixelRatio(q[0]);R.setSize(innerWidth,innerHeight);if(sunL.shadow.mapSize.x!=sz){sunL.shadow.mapSize.set(sz,sz);if(sunL.shadow.map){sunL.shadow.map.dispose();sunL.shadow.map=null}}DPR.ema=16.7;DPR.cd=150}
function DPRtick(){}


const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,1,20000);
const FOG=0xc4e2f5;S.background=new THREE.Color(FOG);S.fog=new THREE.Fog(FOG,1800,14000);
const hemi=new THREE.HemisphereLight(0xdbeafe,0x4b5a3b,.7);S.add(hemi);
const sunL=new THREE.DirectionalLight(0xfff3dc,2.15);sunL.position.set(500,1200,400);sunL.castShadow=true;
sunL.shadow.mapSize.set(3072,3072);const SUND=new V3(.35,.84,.28).normalize();sunL.shadow.camera.left=-400;sunL.shadow.camera.right=400;sunL.shadow.camera.top=400;sunL.shadow.camera.bottom=-400;sunL.shadow.camera.near=600;sunL.shadow.camera.far=3300;
sunL.shadow.bias=-.0004;sunL.shadow.normalBias=.06;sunL.shadow.radius=2.5;S.add(sunL);S.add(sunL.target);
const fl=new THREE.PointLight(0xff9a40,0,900);S.add(fl);
const mat=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.82,metalness:.04},o||{})),
 pm=(c,s)=>new THREE.MeshStandardMaterial({color:c,roughness:Math.max(.12,1-s/125),metalness:.28}),
 mesh=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);return o};
// 하늘 돔 (카메라를 따라다님)
let dome,ocean,clouds,radars=[],shadow,cloudMats=[];
{const c=document.createElement('canvas');c.width=32;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);
 [[0,'#0d3b7c'],[.3,'#2f7fc9'],[.46,'#8cc8ee'],[.5,'#c4e2f5'],[1,'#a7cde6']].forEach(s=>gr.addColorStop(s[0],s[1]));g.fillStyle=gr;g.fillRect(0,0,32,256);
 const SU={sun:{value:new V3(.35,.84,.28)},top:{value:new V3()},mid:{value:new V3()},hor:{value:new V3()},sunCol:{value:new V3()},night:{value:0},tm:{value:0},cov:{value:.5}};
 dome=mesh(new THREE.SphereGeometry(14000,48,32),new THREE.ShaderMaterial({uniforms:SU,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 sun,top,mid,hor,sunCol;uniform float night,tm,cov;varying vec3 vD;
float h1(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*no(p);p=p*2.03+vec2(17.1,9.7);a*=.5;}return s;}
void main(){
 vec3 d=normalize(vD);float h=d.y;vec3 sn=normalize(sun);
 vec3 c=mix(hor,mid,pow(smoothstep(0.,.5,h),.6));
 c=mix(c,top,smoothstep(.15,.9,h));
 c=mix(c,hor*.85,smoothstep(0.,.12,-h));
 float sd=max(dot(d,sn),0.);float ab=smoothstep(-.05,.08,h+.04);
 c+=sunCol*(pow(sd,6.)*.18+pow(sd,48.)*.35+pow(sd,400.)*.8)*ab;
 c+=sunCol*smoothstep(.9993,.9997,sd)*4.*ab;
 c=mix(c,hor,exp(-max(h,0.)*9.)*.35);
 float warm=1.-smoothstep(.08,.5,sn.y);
 c+=sunCol*pow(sd,3.)*exp(-max(h,0.)*7.)*.22*warm;
 if(h>.003){
  float hz=h+.1;vec2 uv=d.xz/hz*3.0+vec2(tm*1.4,tm*.6);
  float f1=fb(uv),f2=fb(uv+sn.xz/hz*.08);
  float th=.6-cov*.2;float den=smoothstep(th,th+.2,f1);
  float lit=clamp(.55+(f1-f2)*5.,0.,1.);float thick=smoothstep(th+.08,th+.4,f1);
  vec3 litC=mix(vec3(1.),sunCol,.28+.5*warm);vec3 shC=mix(hor,top,.4)*.62+vec3(.05);
  vec3 cc=mix(shC,litC,lit*(.72+.28*(1.-thick)));
  cc+=sunCol*pow(sd,12.)*(1.-thick)*.5;
  cc=cc*(1.-night*.92)+vec3(.012,.018,.04)*night;
  cc=mix(hor,cc,smoothstep(0.,.2,h));
  c=mix(c,cc,den*smoothstep(.003,.12,h)*.94);
  vec2 u2=d.xz/(h+.24)*vec2(.55,2.4)+vec2(tm*.4,0.);
  float ci=smoothstep(.52,.95,fb(u2*1.7))*.36*smoothstep(.03,.3,h);
  vec3 cirC=mix(vec3(1.),sunCol,.35+.4*warm)*(1.-night*.85)+vec3(.02,.03,.05)*night;
  c=mix(c,cirC,ci);
 }
 if(night>0.){float st=step(.9972,h1(floor(d*260.)))*night*smoothstep(.02,.25,h);c+=vec3(st);}
 gl_FragColor=vec4(c,1.);}`}));dome.renderOrder=-10;dome.userData.U=SU;
 const ec=document.createElement('canvas');ec.width=512;ec.height=256;const x=ec.getContext('2d'),eg=x.createLinearGradient(0,0,0,256);
 [[0,'#1c4f96'],[.4,'#8fc4ee'],[.495,'#ffffff'],[.52,'#59664a'],[1,'#20241c']].forEach(q=>eg.addColorStop(q[0],q[1]));x.fillStyle=eg;x.fillRect(0,0,512,256);
 for(let i=0;i<40;i++){x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(rnd(0,512),rnd(40,115),rnd(10,40),rnd(3,9),0,0,7);x.fill()}
 x.fillStyle='#fff';x.beginPath();x.arc(150,45,14,0,7);x.fill();
 const et=new THREE.CanvasTexture(ec);et.mapping=THREE.EquirectangularReflectionMapping;et.encoding=THREE.sRGBEncoding;S.environment=new THREE.PMREMGenerator(R).fromEquirectangular(et).texture;dome.frustumCulled=false;S.add(dome);
 }
// 바다/호수: 파도 노멀 + 프레넬 반사 + 태양 반사 + 수심색 + 해안 거품
const TOX=500,TOZ=-5750,TW=28000*MAPSZ,TH=30000*MAPSZ,SEG=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)?[640,690]:[900,965];
{const U0=dome.userData.U,DW=Math.round(500*Math.sqrt(MAPSZ)*GQ.dm),DH=Math.round(536*Math.sqrt(MAPSZ)*GQ.dm),dd=new Uint8Array(DW*DH*4);
 for(let j=0;j<DH;j++)for(let i=0;i<DW;i++){const h=terrain(TOX-TW/2+(i+.5)/DW*TW,TOZ-TH/2+(j+.5)/DH*TH),k=(j*DW+i)*4;dd[k]=Math.round(cl(-h/6,0,1)*255);dd[k+3]=255}
 const dt=new THREE.DataTexture(dd,DW,DH,THREE.RGBAFormat);dt.minFilter=dt.magFilter=THREE.LinearFilter;dt.wrapS=dt.wrapT=THREE.ClampToEdgeWrapping;dt.needsUpdate=true;
 const og=new THREE.PlaneGeometry(40000,40000);og.rotateX(-Math.PI/2);
 ocean=mesh(og,new THREE.ShaderMaterial({polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:8,
  uniforms:{t:{value:0},sun:U0.sun,top:U0.top,mid:U0.mid,hor:U0.hor,sunCol:U0.sunCol,night:U0.night,fogC:{value:S.fog.color},dm:{value:dt},bx:{value:new THREE.Vector4(TOX-TW/2,TOZ-TH/2,TW,TH)}},
  vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float t,night;uniform vec3 sun,top,mid,hor,sunCol,fogC;uniform sampler2D dm;uniform vec4 bx;varying vec3 vW;
vec2 wv(vec2 p,vec2 d,float k,float sp,float sl,float dist){d=normalize(d);float wl=6.2832/k;float f=1.-smoothstep(wl*9.,wl*38.,dist);return d*cos(dot(p,d)*k+t*sp)*sl*f;}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
void main(){
 vec3 Vv=cameraPosition-vW;float dist=length(Vv);vec3 V=Vv/dist;vec2 p=vW.xz;
 vec2 uv=(p-bx.xy)/bx.zw;float dep=1.;
 if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)dep=texture2D(dm,uv).r;
 float calm=mix(.35,1.,smoothstep(0.,.5,dep));
 vec2 g=vec2(0.);
 g+=wv(p,vec2(1.,.35),.035,.9,.06,dist);g+=wv(p,vec2(-.4,1.),.058,1.25,.05,dist);g+=wv(p,vec2(.8,-.7),.11,1.6,.045,dist);
 g+=wv(p,vec2(-.9,-.5),.19,2.1,.04,dist);g+=wv(p,vec2(.3,.95),.33,2.7,.035,dist);g+=wv(p,vec2(-.7,.6),.61,3.3,.03,dist);
 float lf=1.-smoothstep(60.,700.,dist);vec2 q=p*.9+vec2(t*.6,t*.4);g+=vec2(vn(q)-.5,vn(q+31.7)-.5)*.12*lf;
 g*=calm*1.6;
 vec3 N=normalize(vec3(-g.x,1.,-g.y));float nv=max(dot(N,V),0.);float F=.02+.98*pow(1.-nv,5.);
 vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sn=normalize(sun);
 vec3 sky=mix(hor,mid,pow(smoothstep(0.,.5,R.y),.6));sky=mix(sky,top,smoothstep(.15,.9,R.y));
 vec3 wc=mix(vec3(.09,.52,.56),vec3(.015,.14,.26),smoothstep(0.,.75,dep));
 wc*=.55+.45*clamp(sn.y*1.4,0.,1.);wc+=vec3(0.,.05,.04)*pow(1.-nv,2.)*clamp(sn.y,0.,1.);
 vec3 col=mix(wc,sky,F);
 float sd=max(dot(R,sn),0.);float gl=pow(sd,1100.)*6.+pow(sd,180.)*.9+pow(sd,24.)*.12;
 col+=sunCol*gl*(1.-night*.92)*smoothstep(-.02,.1,sn.y);
 float sh=1.-smoothstep(.03,.2,dep);float fo=sh*(.55+.45*sin(dep*70.-t*2.4+vn(p*.05)*6.))*(.6+.4*vn(p*.4+t*.2));
 col=mix(col,vec3(.92,.97,1.)*(1.-night*.8),clamp(fo*.8,0.,1.));
 col=mix(col,fogC,smoothstep(1800.,14000.,dist));
 gl_FragColor=vec4(col,1.);}`}));
 S.add(ocean)}
// 섬/산맥 지형
const FARM=new THREE.Color(0xa3ad4c),FLD=[0xc2b866,0x93a647,0x6f8f38,0xcbb976,0x8a6a45,0xa8ba52].map(h=>new THREE.Color(h)),MOWC=new THREE.Color(0x6aa14c);
const TU={value:0},GLPX=0;
function mg(parts){const pos=[],nor=[],col=[],idx=[],c=new THREE.Color();let off=0;
 for(const q of parts){const g=q.g.clone();g.scale(q.s[0],q.s[1],q.s[2]);g.translate(q.p[0],q.p[1],q.p[2]);g.computeBoundingBox();const bb=g.boundingBox,P2=g.attributes.position,N2=g.attributes.normal,j=.9+Math.random()*.2;c.setRGB(q.c[0],q.c[1],q.c[2]).offsetHSL(HUE,0,0);
  for(let i=0;i<P2.count;i++){const y=P2.getY(i),k=(q.dk?.55+.45*Math.min(1,Math.max(0,(y-bb.min.y)/((bb.max.y-bb.min.y)||1))):1)*j;pos.push(P2.getX(i),y,P2.getZ(i));nor.push(N2.getX(i),N2.getY(i),N2.getZ(i));col.push(c.r*k,c.g*k,c.b*k)}
  const ix=g.index;if(ix)for(let i=0;i<ix.count;i++)idx.push(ix.getX(i)+off);else for(let i=0;i<P2.count;i++)idx.push(i+off);off+=P2.count}
 const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));r.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));r.setAttribute('color',new THREE.Float32BufferAttribute(col,3));r.setIndex(idx);return r}
const IC=d=>new THREE.IcosahedronGeometry(1,d),CN=(r,h)=>new THREE.ConeGeometry(r,h,6);
const LEAF=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 for(let i=0;i<750;i++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*108,v=165+Math.random()*90|0;g.fillStyle='rgb('+v+','+v+','+v+')';g.beginPath();g.ellipse(128+Math.cos(a)*d,128+Math.sin(a)*d,11,5,Math.random()*3.14,0,6.283);g.fill()}
 g.fillStyle='#fff';g.fillRect(0,0,16,16);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXA;return t})();
function treeGeo(pine){const pos=[],nor=[],col=[],uv=[],idx=[],c=new THREE.Color();
 const vert=(p,n,k,u,v)=>{pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);col.push(k.r,k.g,k.b);uv.push(u,v)};
 const quad=(pts,ns,k,uvs)=>{const o=pos.length/3;pts.forEach((p,i)=>vert(p,ns[i],k,uvs[i][0],uvs[i][1]));idx.push(o,o+1,o+2,o,o+2,o+3,o,o+2,o+1,o,o+3,o+2)};
 const limb=(A,B,r0,r1)=>{const d=B.clone().sub(A).normalize(),x=new V3(1,0,0).cross(d).normalize(),z=d.clone().cross(x),k=new THREE.Color(.23,.16,.1).offsetHSL(0,0,rnd(-.02,.02));
  for(let i=0;i<5;i++){const n=[i,i+1].map(j=>x.clone().multiplyScalar(Math.cos(j*1.2566)).addScaledVector(z,Math.sin(j*1.2566))),w=[.02,.98];
   quad([A.clone().addScaledVector(n[0],r0),A.clone().addScaledVector(n[1],r0),B.clone().addScaledVector(n[1],r1),B.clone().addScaledVector(n[0],r1)],[n[0],n[1],n[1],n[0]],k,[w,w,w,w])}};
 const card=(m,ax,ay,center,k)=>{const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>m.clone().addScaledVector(ax,i).addScaledVector(ay,j));
  quad(pts,pts.map(p=>p.clone().sub(center).normalize().add(new V3(0,.5,0)).normalize()),k,[[0,0],[1,0],[1,1],[0,1]])};
 if(pine){limb(new V3(0,0,0),new V3(0,.95,0),.1,.015);
  for(let t=0;t<7;t++){const y=.24+t*.115,r=.95*(1-t/8.2);for(let i=0;i<5;i++){const a=i*1.2566+t*.7+rnd(-.2,.2),out=new V3(Math.cos(a),0,Math.sin(a)),side=new V3(-out.z,0,out.x);
   c.setRGB(.1,.27,.14).offsetHSL(HUE,0,t*.008+rnd(-.025,.025));card(out.clone().multiplyScalar(r*.5).setY(y),out.clone().multiplyScalar(r*.62).setY(-.07),side.multiplyScalar(r*.48),new V3(0,y-.2,0),c)}}
  card(new V3(0,.98,0),new V3(.14,0,0),new V3(0,.11,0),new V3(0,.8,0),c)}
 else{const top=new V3(.02,.5,0),mid=new V3(0,.74,0);limb(new V3(0,0,0),top,.13,.07);
  for(let i=0;i<5;i++){const a=i*1.2566+rnd(-.3,.3);limb(new V3(0,rnd(.32,.48),0),new V3(Math.cos(a)*.62,rnd(.62,.88),Math.sin(a)*.62),.055,.015)}
  for(let i=0;i<34;i++){const y=1-2*(i+.5)/34,a=i*2.4,q=Math.sqrt(1-y*y),d=rnd(.55,1),m=new V3(Math.cos(a)*q*.95*d,.74+y*.4*d,Math.sin(a)*q*.95*d),
   ax=new V3(rnd(-1,1),rnd(-.5,.5),rnd(-1,1)).normalize(),ay=new V3(rnd(-1,1),rnd(.2,1),rnd(-1,1)).cross(ax).normalize(),sz=rnd(.3,.45);
   c.setRGB(.18,.38,.12).offsetHSL(HUE+rnd(-.025,.025),0,y*.06+rnd(-.025,.025));card(m,ax.multiplyScalar(sz),ay.multiplyScalar(sz*.75),mid,c)}}
 const r=new THREE.BufferGeometry();[['position',pos,3],['normal',nor,3],['color',col,3],['uv',uv,2]].forEach(([n,a,k])=>r.setAttribute(n,new THREE.Float32BufferAttribute(a,k)));r.setIndex(idx);return r}
const TG={pine:treeGeo(1),oak:treeGeo(0)};
const TM=new THREE.MeshStandardMaterial({color:0xffffff,map:LEAF,alphaTest:.35,vertexColors:true,roughness:.92,metalness:0});
TM.onBeforeCompile=sh=>{sh.uniforms.uT=TU;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float hh=max(position.y,0.);float sw=hh*hh*.08;vec4 ip=vec4(0.);\n#ifdef USE_INSTANCING\nip=instanceMatrix[3];\n#endif\ntransformed.x+=sin(uT*1.4+ip.x*.07+ip.z*.05)*sw;transformed.z+=cos(uT*1.15+ip.z*.06+ip.x*.03)*sw*.8;}')};

// ===== 지형 질감: 4단계 디테일(5m·32m·300m·2.5km) + 바이옴 색 변화 + 경사 암석 =====
const DRYG=new THREE.Color(0x7f8c3c),DKG=new THREE.Color(0x244f20),WETS=new THREE.Color(0x8d8264),ROCK=new THREE.Color(0x6e675c);
const vnz=P=>{const L=[];for(let i=0;i<P*P;i++)L.push(Math.random());return(x,y)=>{const fx=x/256*P,fy=y/256*P,ix=Math.floor(fx),iy=Math.floor(fy),u=fx-ix,v=fy-iy,sx=u*u*(3-2*u),sy=v*v*(3-2*v),a=L[(iy%P)*P+ix%P],b=L[(iy%P)*P+(ix+1)%P],c=L[((iy+1)%P)*P+ix%P],d=L[((iy+1)%P)*P+(ix+1)%P];return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy}};
const mkGT=fn=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const v=Math.max(0,Math.min(255,fn(x,y)|0)),k=(y*256+x)*4;im.data[k]=im.data[k+1]=im.data[k+2]=v;im.data[k+3]=255}g.putImageData(im,0,0);const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.anisotropy=MAXA;return tx};
const TXF=(()=>{const a=vnz(8),b=vnz(32),c=vnz(64);const tx=mkGT((x,y)=>128+(Math.random()-.5)*60+(c(x,y)-.5)*90+(b(x,y)-.5)*80+(a(x,y)-.5)*50);tx.repeat.set(872,1031);return tx})();
const MACT=(()=>{const a=vnz(4),b=vnz(8),c=vnz(16),d=vnz(32);return mkGT((x,y)=>128+((a(x,y)+b(x,y)*.6+c(x,y)*.35+d(x,y)*.2)/2.15-.5)*420)})();
const nzp=(x,z)=>Math.max(0,Math.min(1,nz(x,z)));
function TERRAIN_SHADER(m){m.onBeforeCompile=sh=>{sh.uniforms.uMac={value:MACT};
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTWP;\nvarying vec3 vTWN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTWP = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;\nvTWN = normalize( mat3( modelMatrix ) * objectNormal );');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n#if defined(USE_MAP)&&!defined(USE_UV)\n#define vUv vMapUv\n#endif\nuniform sampler2D uMac;\nvarying vec3 vTWP;\nvarying vec3 vTWN;').replace('#include <map_fragment>',`
#ifdef USE_MAP
 float tdA = texture2D( map, vUv * 7.3 ).r;
 float tdB = texture2D( map, vUv ).r;
 float tdC = texture2D( uMac, vUv * 0.11 + vec2( 0.31, 0.77 ) ).r;
 float tdD = texture2D( uMac, vUv * 0.0127 ).r;
 mat2 tdR = mat2( 0.8, -0.6, 0.6, 0.8 );
 tdA = ( tdA + texture2D( map, tdR * vUv * 7.3 + 0.37 ).r - 0.5 ) * 1.0;
 tdB = ( tdB + texture2D( map, tdR * vUv * 0.93 + 0.61 ).r - 0.5 ) * 1.0;
 float tdFar = 1.0 - 0.5 * smoothstep( 500.0, 3500.0, length( vTWP - cameraPosition ) );
 float tdN = ( 1.0 + ( tdA - 0.5 ) * 0.55 ) * ( 1.0 + ( tdB - 0.5 ) * 0.7 ) * ( 1.0 + ( tdC - 0.5 ) * 0.9 * tdFar ) * ( 1.0 + ( tdD - 0.5 ) * 0.7 * tdFar );
 #if ${TMB0?0:1}
 float tdDist = length( vTWP - cameraPosition );
 float tdNear = 1.0 - smoothstep( 25.0, 450.0, tdDist );
 float tdFine = ( texture2D( map, vUv * 61.0 ).r - 0.5 ) * 0.55 + ( texture2D( map, tdR * vUv * 157.0 + 0.2 ).r - 0.5 ) * 0.5;
 tdN *= 1.0 + tdFine * tdNear * 0.9;
 #endif
 float tdT = texture2D( uMac, vUv * 0.037 + vec2( 0.6, 0.2 ) ).r - 0.5;
 diffuseColor.rgb *= vec3( 1.0 + tdT * 0.26 * tdFar, 1.0 + tdT * 0.08 * tdFar, 1.0 - tdT * 0.24 * tdFar );
 diffuseColor.rgb *= clamp( tdN, 0.3, 1.9 ) * 0.9;
#endif`).replace('#include <color_fragment>',`#include <color_fragment>
 {
  vec3 cnW = normalize( vTWN );
  float cliffK = 1.0 - smoothstep( 0.78, 0.93, cnW.y );
  if ( cliffK > 0.001 ) {
   vec3 bw = pow( abs( cnW ), vec3( 4.0 ) );
   bw = bw / ( bw.x + bw.y + bw.z );
   vec3 pp = vTWP;
   float rF = texture2D( map, pp.zy * 0.35 ).r * bw.x + texture2D( map, pp.xz * 0.35 ).r * bw.y + texture2D( map, pp.xy * 0.35 ).r * bw.z;
   float rM = texture2D( map, pp.zy * 0.06 ).r * bw.x + texture2D( map, pp.xz * 0.06 ).r * bw.y + texture2D( map, pp.xy * 0.06 ).r * bw.z;
   float mA = texture2D( uMac, pp.zy * 0.011 ).r * bw.x + texture2D( uMac, pp.xz * 0.011 ).r * bw.y + texture2D( uMac, pp.xy * 0.011 ).r * bw.z;
   float strata = 0.5 + 0.5 * sin( pp.y * 0.5 + mA * 8.0 + rM * 1.5 );
   strata = mix( strata, 0.55, smoothstep( 250.0, 2200.0, length( vTWP - cameraPosition ) ) * 0.85 );
   vec3 rockDark = vec3( 0.30, 0.26, 0.22 );
   vec3 rockLight = vec3( 0.58, 0.52, 0.44 );
   vec3 rock = mix( rockDark, rockLight, clamp( strata * 0.65 + mA * 0.6 - 0.1, 0.0, 1.0 ) );
   rock *= 0.55 + 0.9 * rM * ( 0.7 + 0.6 * rF );
   rock = mix( rock, vec3( 0.20, 0.30, 0.15 ), smoothstep( 0.55, 0.9, rF ) * 0.18 * ( 1.0 - cliffK * 0.4 ) );
   diffuseColor.rgb = mix( diffuseColor.rgb, rock, cliffK * 0.94 );
  }
 }`)}}
// ===== 청크 지형/나무: 가까운 곳부터 조금씩 만들어 붙임 (점진 로딩) =====
const TMB0=matchMedia('(pointer:coarse)').matches,CH=2000,CS=TMB0?GQ.cs[1]:GQ.cs[0],CSP=CH/CS,CNX=Math.ceil(TW/CH),CNZ=Math.ceil(TH/CH),X0=TOX-TW/2,Z0=TOZ-TH/2;
const tMat=mat(0xffffff,{vertexColors:true,flatShading:false,map:TXF});TERRAIN_SHADER(tMat);
const tIdx=(()=>{const n=CS,ix=new Uint16Array(n*n*6);let k=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;ix[k++]=a;ix[k++]=c;ix[k++]=b;ix[k++]=b;ix[k++]=c;ix[k++]=d}return new THREE.BufferAttribute(ix,1)})();
const TREEM=[];
function* buildTerrainChunk(ci,cj){
 const n=CS,s=CSP,x0=X0+ci*CH,z0=Z0+cj*CH,G=n+3,H=new Float32Array(G*G);
 for(let j=-1;j<=n+1;j++){for(let i=-1;i<=n+1;i++)H[(j+1)*G+i+1]=terrain(x0+i*s,z0+j*s);if((j&3)==3)yield}
 const V=(n+1)*(n+1),pos=new Float32Array(V*3),nor=new Float32Array(V*3),col=new Float32Array(V*3),uv=new Float32Array(V*2),cc=new THREE.Color();
 for(let j=0;j<=n;j++){if((j&7)==7)yield;for(let i=0;i<=n;i++){
  const k=j*(n+1)+i,g=(j+1)*G+i+1,y=H[g],wx=x0+i*s,wz=z0+j*s,cd=cityD(wx,wz);
  pos[k*3]=i*s;pos[k*3+1]=y;pos[k*3+2]=j*s;
  const dx=(H[g+1]-H[g-1])/(2*s),dz=(H[g+G]-H[g-G])/(2*s),il=1/Math.sqrt(dx*dx+1+dz*dz);nor[k*3]=-dx*il;nor[k*3+1]=il;nor[k*3+2]=-dz*il;
  uv[k*2]=(wx-X0)/TW;uv[k*2+1]=1-(wz-Z0)/TH;
  cc.setHex(y>.2&&y<12&&cd<20?0x6f7468:y<.2?0x164e63:y<2.4?0xd6c79c:y<90?0x3f7d32:y<260?0x2f6327:y<520?0x6b7280:0xe5e7eb);
  if(y>=2.4&&y<7&&cd>25)cc.lerp(FARM,nz(wx*.011,wz*.011)*.75);if(y>=2.4&&y<150&&cd>25){cc.lerp(DRYG,nzp(wx*.0045+9,wz*.0045)*.4);if(y>4)cc.lerp(DKG,nzp(wx*.02,wz*.02)*.3)}else if(y>.2&&y<.9)cc.lerp(WETS,.5);
  if(y>=2.4&&y<7&&cd>25&&Math.abs(dx)<.12&&Math.abs(dz)<.12){const r=hs(Math.floor((wx*.866+wz*.5)/240),Math.floor((-wx*.5+wz*.866)/320));if(r<.82)cc.lerp(FLD[(r/.82*FLD.length)|0],.6)}
   for(const rw of RW){const ax=axf(rw,wx),az=Math.abs(wz-rw.z);if(ax<rw.w*1.9+40&&az<rw.len*.58+40){cc.setHex(0x4e8a3a).lerp(MOWC,(.5+.5*Math.sin(wz*.0524))*.4);break}}
   cc.offsetHSL(HUE,0,(Math.sin(wx*.07)+Math.cos(wz*.07))*.025);
  if(y>=2.4){const sl=Math.max(Math.abs(dx),Math.abs(dz));if(sl>.2){const a=Math.min(.85,(sl-.2)*1.6);cc.r+=(ROCK.r-cc.r)*a;cc.g+=(ROCK.g-cc.g)*a;cc.b+=(ROCK.b-cc.b)*a}}
  col[k*3]=cc.r;col[k*3+1]=cc.g;col[k*3+2]=cc.b}}
 yield;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(tIdx);
 const t=new THREE.Mesh(g,tMat);t.position.set(x0,0,z0);t.receiveShadow=true;t.matrixAutoUpdate=false;t.updateMatrix();S.add(t)}
const TPL=Math.round((TMB0?420:1300)*GQ.tr),TOK=Math.round((TMB0?300:950)*GQ.tr);
function* buildTreeChunk(ci,cj){
 const x0=X0+ci*CH,z0=Z0+cj*CH;let a=((SEED^Math.imul(ci+7,73856093)^Math.imul(cj+13,19349663))>>>0)||1;
 const lr=()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const o=new THREE.Object3D(),PM=[],PC=[],BM=[],BC=[],vn=(x,z)=>{for(let i=0;i<VIL.length;i++){const v=VIL[i],dx=v[0]-x,dz=v[1]-z;if(dx*dx+dz*dz<44100)return 1}return 0};
 for(let tr=0;tr<26000&&(PM.length<TPL||BM.length<TOK);tr++){if((tr&127)==127)yield;const x=x0+lr()*CH,z=z0+lr()*CH;const fa=nz(x*.0013+11,z*.0013+5)>=.55||lr()<=.08,fb=nz(x*.0042+31,z*.0042+17)>=.6||lr()<=.03;if(!fa&&!fb)continue;const y=terrain(x,z),pl=y<4.2;if(pl?(!fb||nz(x*.0016+3,z*.0016+8)>=.52||vn(x,z)):!fa)continue;if(y<2.6||y>300||cityD(x,z)<120||(rwAt(x,z,200)||platAt(x,z,60))||onRoad(x,z,14))continue;if(y>150&&lr()<(y-150)/200)continue;
  const br=y<110&&(pl||lr()<.55);if(br?BM.length>=TOK:PM.length>=TPL)continue;
  const h=(br?8:10)+lr()*12*(1-y/500);o.position.set(x,y-.4,z);o.rotation.y=lr()*6.28;
  if(br){const w=h*(.24+lr()*.06);o.scale.set(w,h*.72,w)}else{const w=h*(.24+lr()*.1);o.scale.set(w,h,w)}
  o.updateMatrix();const M=br?BM:PM,C=br?BC:PC;M.push(o.matrix.clone());C.push(.85+lr()*.3,.85+lr()*.3,.85+lr()*.3)}
 const col=new THREE.Color();yield;
 for(const[M,C,geo]of[[PM,PC,TG.pine],[BM,BC,TG.oak]]){if(!M.length)continue;yield;const im=new THREE.InstancedMesh(geo,TM,M.length);
  M.forEach((m,k)=>{im.setMatrixAt(k,m);col.setRGB(C[k*3],C[k*3+1],C[k*3+2]);im.setColorAt(k,col)});
  im.castShadow=false;im.frustumCulled=false;im.userData.c=[x0+CH/2,z0+CH/2];S.add(im);TREEM.push(im)}}
// 작업 큐: 포커스(시작 공항/플레이어)에서 가까운 순. 지형 먼저, 나무는 뒤로 밀림
let _tpE=null,_tpT='';let TQ=[],TQn=0,TFX=0,TFZ=0,TQt=0,TQc=null;
for(let j=0;j<CNZ;j++)for(let i=0;i<CNX;i++){TQ.push({k:0,i,j},{k:1,i,j})}TQt=TQ.length;
function tFocus(x,z){TFX=x;TFZ=z;if(!TQ.length)return;for(const q of TQ){const dx=X0+(q.i+.5)*CH-x,dz=Z0+(q.j+.5)*CH-z;q.d=Math.sqrt(dx*dx+dz*dz)+(q.k?2500:0)}TQ.sort((a,b)=>a.d-b.d)}
function tReady(x,z,r){return!TQc&&!TQ.some(q=>{const dx=X0+(q.i+.5)*CH-x,dz=Z0+(q.j+.5)*CH-z;return dx*dx+dz*dz<r*r})}
function tPump(ms){if(!TQc&&!TQ.length)return;const t0=performance.now();
 while((TQc||TQ.length)&&performance.now()-t0<ms){if(!TQc){const q=TQ.shift();q.g=q.k?buildTreeChunk(q.i,q.j):buildTerrainChunk(q.i,q.j);TQc=q}
  if(TQc.g.next().done)TQc=null}
 const el=_tpE||(_tpE=document.getElementById('tp')),left=TQ.length+(TQc?1:0);if(el){if(left){const tx='지형 로딩 '+Math.round((1-left/TQt)*100)+'%';if(tx!==_tpT){if(!_tpT)el.style.display='block';_tpT=tx;el.textContent=tx}}else if(_tpT){_tpT='';el.style.display='none'}}}
const _fr=new THREE.Frustum(),_pm=new THREE.Matrix4(),_sp=new THREE.Sphere(new THREE.Vector3(),1500);
const _tvM=new Float64Array(18);let _tvN=-1;
function treeVis(){C.updateMatrixWorld();{const e=C.matrixWorld.elements,q=C.projectionMatrix.elements;let same=_tvN===TREEM.length&&_tvM[16]===q[0]&&_tvM[17]===q[5];if(same)for(let i=0;i<16;i++)if(_tvM[i]!==e[i]){same=false;break}if(same)return;for(let i=0;i<16;i++)_tvM[i]=e[i];_tvM[16]=q[0];_tvM[17]=q[5];_tvN=TREEM.length}_pm.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse);_fr.setFromProjectionMatrix(_pm);const cp=C.position;
 for(const m of TREEM){const c=m.userData.c;_sp.center.set(c[0],150,c[1]);const dx=c[0]-cp.x,dz=c[1]-cp.z;m.visible=dx*dx+dz*dz<169e6&&_fr.intersectsSphere(_sp)}}
tFocus(RW[0].x,RW[0].z);
// 공항
/* ===== 활주로 도색 텍스처: 실제 규격 비율(미터 단위)로 그린다 ===== */
function mkRwTex(w,len,nA,sA,nB,sB){
 const mob=matchMedia('(pointer:coarse)').matches,W=256,H=mob?2048:4096,sx=W/w,sy=H/len;
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 g.fillStyle='#30333a';g.fillRect(0,0,W,H);
 for(let i=0;i<260;i++){const pw=rnd(10,w),ph=rnd(15,90),px=rnd(-5,w),py=rnd(0,len);g.fillStyle=Math.random()<.5?'rgba(255,255,255,'+rnd(.012,.03)+')':'rgba(0,0,0,'+rnd(.03,.07)+')';g.fillRect(px*sx,py*sy,pw*sx,ph*sy)}
 for(let i=0;i<(mob?9000:24000);i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.1)';g.fillRect(Math.random()*W,Math.random()*H,1+Math.random()*1.5,1)}
 g.fillStyle='rgba(0,0,0,.14)';for(let u=40;u<len;u+=rnd(90,160))g.fillRect(0,u*sy,W,1);
 const X=x=>W/2+x*sx,Y=u=>H-u*sy,bar=(x0,x1,u0,u1)=>g.fillRect(X(x0),Y(u1),(x1-x0)*sx,(u1-u0)*sy),PAINT='rgba(232,234,236,.93)';
 g.fillStyle=PAINT;bar(-w/2+1.2,-w/2+2.1,0,len);bar(w/2-2.1,w/2-1.2,0,len);
 // 한쪽 끝(아래쪽=접근 방향)을 그리고, 180° 돌려 반대쪽 끝도 그린다
 const end=(num,suf)=>{
  for(let k=0;k<80;k++){const u=rnd(120,760),wd=rnd(.4,2.2),x=rnd(-5.5,5.5),l=rnd(6,45),a=rnd(.03,.09)*(1-Math.abs(u-450)/420);g.fillStyle='rgba(8,8,10,'+Math.max(0,a)+')';bar(x-wd/2,x+wd/2,u,u+l)}
  g.fillStyle='rgba(10,10,12,.06)';bar(-4.2,4.2,280,560);
  g.fillStyle=PAINT;
  for(let k=0;;k++){const x0=2.7+k*3.6;if(x0+1.8>w/2-2.6)break;bar(x0,x0+1.8,6,36);bar(-x0-1.8,-x0,6,36)}
  g.save();g.translate(X(0),Y(46));g.scale(sx*.62,sy);g.font='bold 15px Arial,Helvetica,sans-serif';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(num,0,0);g.restore();
  if(suf){g.save();g.translate(X(0),Y(62));g.scale(sx*.62,sy);g.font='bold 15px Arial,Helvetica,sans-serif';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(suf,0,0);g.restore()}
  for(const t of[[150,3],[300,2],[450,2],[600,1],[750,1]])for(let k=0;k<t[1];k++){const x0=6+k*3.4;bar(x0,x0+1.8,t[0],t[0]+22);bar(-x0-1.8,-x0,t[0],t[0]+22)}
  bar(9,15,400,445);bar(-15,-9,400,445)};
 end(nA,sA);g.save();g.translate(W/2,H/2);g.rotate(Math.PI);g.translate(-W/2,-H/2);end(nB,sB);g.restore();
 g.fillStyle=PAINT;for(let u=90;u<len-90;u+=50)bar(-.45,.45,u,u+30);
 const tx=new THREE.CanvasTexture(c);tx.anisotropy=MAXA;return tx}
const RTf=ts=>new THREE.MeshStandardMaterial({map:mkRwTex(60,3000,'36',ts>0?'R':'L','18',ts>0?'L':'R'),roughness:.68,metalness:0,envMapIntensity:.6,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
/* 투광등이 바닥에 만드는 빛 웅덩이: 가장자리가 없는 부드러운 방사형 감쇠 */
let _poolT=null;function POOLTEX(){if(_poolT)return _poolT;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);
 for(let i=0;i<=16;i++){const t=i/16;gr.addColorStop(t,'rgba(255,255,255,'+(Math.pow(1-t,2.6)*(1-Math.pow(t,6))).toFixed(4)+')')}
 g.fillStyle=gr;g.fillRect(0,0,128,128);_poolT=new THREE.CanvasTexture(c);return _poolT}
const GA=[],FZ=[],APR=[],GLP=[];
{ const bm=c=>new THREE.MeshBasicMaterial({color:c}),LW=bm(0xfef9c3),LG=bm(0x34d399),LR=bm(0xf87171),LC=bm(0x38bdf8);
 const ringG=new THREE.RingGeometry(44,48,40);
 RW.forEach((rw,idx)=>{
  const gp=new THREE.Group();gp.position.set(rw.x,rw.el+.06,rw.z);
  const tx=mkRwTex(rw.w,rw.len,'36',rw.ts>0?'L':'R','18',rw.ts>0?'R':'L');
  try{const shm=new THREE.MeshStandardMaterial({color:0x45484e,roughness:.9,metalness:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),sg=new THREE.PlaneGeometry(7.5,rw.len);sg.rotateX(-Math.PI/2);
   for(const sx2 of[-1,1]){const o=mesh(sg,shm,sx2*(rw.w/2+3.75),0,0);o.receiveShadow=true;gp.add(o)}
   const bg=new THREE.PlaneGeometry(rw.w+15,60);bg.rotateX(-Math.PI/2);
   for(const sz2 of[-1,1]){const o=mesh(bg,shm,0,0,sz2*(rw.len/2+30));o.receiveShadow=true;gp.add(o)}}catch(e){console.error('rwShoulder',e)}
  const pg=new THREE.PlaneGeometry(rw.w,rw.len);pg.rotateX(-Math.PI/2);
  {const rwm=mesh(pg,new THREE.MeshStandardMaterial({map:tx,roughness:.68,metalness:0,envMapIntensity:.6,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));rwm.receiveShadow=true;gp.add(rwm)}
  const lg=new THREE.BoxGeometry(1.2,1.2,1.2);
  for(let z=-rw.len/2;z<=rw.len/2;z+=60){const m=Math.abs(z)>=rw.len/2-20?(z>0?LG:LR):LW;
   gp.add(mesh(lg,m,-rw.w/2-2,.7,z),mesh(lg,m,rw.w/2+2,.7,z))}
   for(let z=-rw.len/2;z<=rw.len/2;z+=60){const e=Math.abs(z)>=rw.len/2-20,c=e?(z>0?[.2,.85,.55]:[.95,.3,.3]):[1,.95,.7];for(const sx of[-1,1])GLP.push(rw.x+sx*(rw.w/2+2),rw.el+1.4,rw.z+z,c[0],c[1],c[2],e?20:15)}
   for(let i=1;i<=8;i++)GLP.push(rw.x,rw.el+2,rw.z+rw.len/2+i*55,1,i<=2?.3:.95,i<=2?.3:.7,24);
  for(let i=1;i<=8;i++){gp.add(mesh(new THREE.BoxGeometry(i===3?24:10,1.4,1.4),i<=2?LR:LW,0,1.2,rw.len/2+i*55))}
  // 진입 유도 링 (ILS와 같은 3.0° 활공경로)
  const rm=new THREE.MeshBasicMaterial({color:idx?0x38bdf8:0x34d399,transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false});
  APR[idx]=[];for(let d=7200;d>=800;d-=800){const r=mesh(ringG,rm.clone(),0,d*.0524+4.4+30*Math.min(1,Math.max(0,(d-1500)/6500)),rw.len/2-300+d);r.userData.d=d;gp.add(r);APR[idx].push(r)}
  // 관제탑
  const sd=idx?-1:1,tw=new THREE.Group();tw.position.set(sd*(rw.w/2+50),0,-60);
  {const conc=mat(0xdfe3e7),dkm=mat(0x2b3440),glm=new THREE.MeshStandardMaterial({color:0x8fc3dc,metalness:.6,roughness:.08,transparent:true,opacity:.5,depthWrite:false});
    tw.add(mesh(new THREE.BoxGeometry(22,9,18),mat(0xcfd6dd),0,4.5,0),mesh(new THREE.BoxGeometry(22.3,2.2,18.3),new THREE.MeshStandardMaterial({color:0x24394a,metalness:.5,roughness:.2}),0,5.2,0),mesh(new THREE.BoxGeometry(23,.7,19),mat(0x8d97a2),0,9.3,0),
     mesh(new THREE.CylinderGeometry(3.4,4.6,27,12),conc,0,22.5,0),mesh(new THREE.CylinderGeometry(7.6,5.4,1.6,16),conc,0,36.6,0),
     mesh(new THREE.CylinderGeometry(5.9,5.9,6,12),mat(0x1b2733),0,39.5,0),mesh(new THREE.CylinderGeometry(10,7.2,6.5,16),glm,0,39.5,0),
     mesh(new THREE.CylinderGeometry(10.4,10.4,.8,16),dkm,0,43.1,0),mesh(new THREE.ConeGeometry(10.8,2.4,16),mat(0xb8c0c8),0,44.7,0),mesh(new THREE.CylinderGeometry(.18,.18,7,6),mat(0x8d97a2),0,49,0));
    for(let i=0;i<10;i++){const an=i/10*Math.PI*2,m=mesh(new THREE.BoxGeometry(.4,6.6,.4),dkm,Math.cos(an)*8.6,39.5,Math.sin(an)*8.6);tw.add(m)}}
   const rd=new THREE.Group();rd.position.y=47;rd.add(mesh(new THREE.BoxGeometry(8,2.2,1.2),mat(0xf8fafc)),mesh(new THREE.SphereGeometry(1.1,8,8),LR,0,2.5,0));tw.add(rd);radars.push(rd);gp.add(tw);GLP.push(rw.x+sd*(rw.w/2+50),rw.el+49.5,rw.z-60,1,.25,.2,26,rw.x+sd*(rw.w/2+50),rw.el+39,rw.z-60,.5,.8,1,40);
  // 격납고
  for(let h=0;h<(rw.ct?4:2);h++){const hg=new THREE.Group();hg.position.set(sd*(rw.w/2+56),0,50+h*75);
    const ar=new THREE.CylinderGeometry(22,22,34,20,1,false,0,Math.PI);ar.rotateZ(Math.PI/2);
    const rf=mesh(ar,mat(0xaeb8c2,{metalness:.35,roughness:.5,side:THREE.DoubleSide}),0,5,0);rf.scale.y=.52;rf.castShadow=true;
    hg.add(mesh(new THREE.BoxGeometry(34,5,44),mat(0x9aa7b5),0,2.5,0),rf,mesh(new THREE.BoxGeometry(34.4,.9,44.4),mat(idx?0x059669:0x2563eb),0,4.6,0),mesh(new THREE.BoxGeometry(.5,9.5,30),mat(0x2f3a46),-sd*17.2,4.75,0));gp.add(hg)}
   {const gx=sd*63,gz=-220,fx=sd*48,fz=112,pm2=mat(0x3b4048),yl=bm(0xfacc15),
     bc=(c,h)=>mesh(new THREE.CylinderGeometry(6,6,h,20,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.24,side:THREE.DoubleSide,depthWrite:false})),
     lab=(t,c)=>{const cv=document.createElement('canvas');cv.width=256;cv.height=64;const g=cv.getContext('2d');g.fillStyle='rgba(8,15,22,.8)';g.fillRect(0,0,256,64);g.strokeStyle=c;g.lineWidth=4;g.strokeRect(2,2,252,60);g.fillStyle=c;g.font='bold 26px sans-serif';g.textAlign='center';g.fillText(t,128,42);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));sp.scale.set(44,11,1);return sp};
    gp.add(mesh(new THREE.BoxGeometry(34,.08,34),mat(0x6a4a20),fx,.02,fz));
    const rg2=new THREE.RingGeometry(9,10.2,32);rg2.rotateX(-Math.PI/2);
    
    
    const b1=bc(0x22d3ee,70);b1.position.set(gx,35,gz);const l1=lab('승강장 '+rw.sn,'#22d3ee');l1.position.set(gx,78,gz);
    const b2=bc(0xfb923c,45);b2.position.set(fx,22,fz);const l2=lab('연료 구역','#fb923c');l2.position.set(fx,53,fz);
    const tk=mesh(new THREE.CylinderGeometry(1.6,1.6,7,12),mat(0xf1f5f9),fx+sd*9,2.8,fz);tk.rotation.x=Math.PI/2;
    gp.add(b2,l2,tk,mesh(new THREE.BoxGeometry(3,2.4,3),mat(0xef4444),fx+sd*9,1.6,fz+5.5));
    [6,26,46].forEach(y=>GLP.push(rw.x+fx,rw.el+y,rw.z+fz,.98,.57,.24,36));FZ.push({x:rw.x+fx,z:rw.z+fz,r:17,i:idx})}
  gp.add(mesh(new THREE.CylinderGeometry(.8,.8,18,6),LC,-sd*(rw.w/2+25),9,rw.len/2-20));
  // 나무
  const tm=mat(0x5c4033),lm=mat(0x226b2a);
  for(let t=0;t<(rw.ct?10:80);t++){const tx2=(Math.random()>.5?1:-1)*(rw.w/2+80+Math.random()*160),tz=(Math.random()-.5)*(rw.len+160),wy=terrain(rw.x+tx2,rw.z+tz);if(wy<2.2||tx2*sd<0)continue;
   const tr=new THREE.Group();tr.position.set(tx2,wy-rw.el-.06,tz);tr.scale.setScalar(1);
   {const pn=Math.random()<.5,m=mesh(pn?TG.pine:TG.oak,TM),h=11+Math.random()*7;m.scale.set(h*.27,h*(pn?1:.72),h*.27);m.rotation.y=Math.random()*6;tr.add(m)}gp.add(tr)}
  S.add(gp)})}
/* ===== 통창 커튼월 + 투광등 스포트라이트 풀 ===== */
window.APSG=window.APSG||[];window.MAST=window.MAST||[];
const GLK=(()=>{const W=64,H=128,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},c1=mk(),g=c1.getContext('2d'),c2=mk(),e=c2.getContext('2d');
 let gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#5f93b3');gr.addColorStop(.5,'#8cc0d9');gr.addColorStop(1,'#4d7f9c');g.fillStyle=gr;g.fillRect(0,0,W,H);
 e.fillStyle='#000';e.fillRect(0,0,W,H);
 for(let f=0;f<2;f++){const y0=f*64;
  const lg=e.createLinearGradient(0,y0+4,0,y0+60);lg.addColorStop(0,'#fff0c8');lg.addColorStop(.25,'#7a5a2a');lg.addColorStop(1,'#241808');e.fillStyle=lg;e.fillRect(3,y0+4,W-3,56);
  e.fillStyle='#ffe9b8';e.fillRect(6,y0+7,W-9,3);
  g.fillStyle='#202a33';g.fillRect(0,y0,W,4);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(0,y0+4,W,2);
  for(let k=0;k<3;k++){e.fillStyle='rgba(0,0,0,.55)';e.fillRect(14+k*18,y0+22,5,34)}}
 g.fillStyle='#202a33';g.fillRect(0,0,3,H);e.fillStyle='#000';e.fillRect(0,0,3,H);
 const t1=new THREE.CanvasTexture(c1),t2=new THREE.CanvasTexture(c2);for(const t of[t1,t2]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=MAXA}t1.encoding=t2.encoding=THREE.sRGBEncoding;
 const m=new THREE.MeshStandardMaterial({map:t1,emissiveMap:t2,emissive:0xffffff,emissiveIntensity:.05,metalness:.85,roughness:.07,envMapIntensity:1.5});APSG.push(m);return m})();
function skinP(cx,cy,cz,w,h,ry){const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/6,uv.getY(i)*h/8.8);const o=new THREE.Mesh(g,GLK);o.position.set(cx,cy,cz);o.rotation.y=ry;S.add(o)}
function boxSkin(cx,y0,cz,w,h,d,th){const c=Math.cos(th),s=Math.sin(th),F=[[0,d/2+.07,w,0],[0,-d/2-.07,w,Math.PI],[w/2+.07,0,d,Math.PI/2],[-w/2-.07,0,d,-Math.PI/2]];
 for(const[ox,oz,L,ph]of F)skinP(cx+ox*c+oz*s,y0+h/2,cz-ox*s+oz*c,L,h,th+ph)}
const SPOTS=[];for(let i=0;i<10;i++){const l=new THREE.SpotLight(0xffe6bd,0,170,Math.PI/2.7,.6,2);l.target=new THREE.Object3D();S.add(l,l.target);SPOTS.push(l)}
const SPI=1900;let _spF=0,_spI=[],_spB=null,_spD=null;
let _lvF=0;window.spotUpd=function(){if((_lvF++%30)==0&&window.LOTG){const c0=C.position;for(const g of LOTG){const c=g.userData.c;g.visible=!c||Math.hypot(c.x-c0.x,c.z-c0.z)<4500}}const k=Math.max(.3,Math.min(1,(typeof NI=='number'?NI:0)*1.6)),c=C.position;
 if(k>.02&&(_spF++%20==0)){const M=window.MAST,n=M.length,K=Math.min(SPOTS.length,n);if(!_spB||_spB.length!=K){_spB=new Array(K);_spD=new Float64Array(K)}let cn=0;for(let i=0;i<n;i++){const m=M[i],dx=m[0]-c.x,dy=m[1]-c.y,dz=m[2]-c.z,dd=dx*dx+dy*dy+dz*dz;if(cn<K||dd<_spD[cn-1]){let j=cn<K?cn++:K-1;while(j>0&&_spD[j-1]>dd){_spD[j]=_spD[j-1];_spB[j]=_spB[j-1];j--}_spD[j]=dd;_spB[j]=i}}_spI=_spB}
 SPOTS.forEach((l,i)=>{const m=_spI[i]!=null?window.MAST[_spI[i]]:null;if(!m||k<.02){l.intensity=0;return}l.position.set(m[0],m[1],m[2]);l.target.position.set(m[3],m[4],m[5]);l.intensity=SPI*k})};
const MASTX={};function addMast(x,y,z,tx,tz,hd){/* 모양·재질이 같은 투광등 기둥/머리는 하나를 공유(화면 동일) → 정적 배칭이 한 번에 묶는다 */const MX=MASTX;if(!MX.pg){MX.pg=new THREE.CylinderGeometry(.5,.8,30,8);MX.hg=new THREE.BoxGeometry(8,2.6,1.4);MX.hm=new THREE.MeshBasicMaterial({color:0xfff1c8})}S.add(mesh(MX.pg,mat(0x7b838b),x,y+15,z));const h=mesh(MX.hg,MX.hm,x,y+30.4,z);h.rotation.y=hd||0;S.add(h);window.MAST.push([x,y+29,z,tx,y,tz]);GLP.push(x,y+30,z,1,.92,.72,24)}

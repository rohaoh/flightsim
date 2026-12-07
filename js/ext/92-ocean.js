/* ===== 바다 고품질화: 실시간 평면 반사 · 수심(해안 거리 기반 해저 경사) · 날씨 따라 파고/흰파도 =====
 - 기존 ocean 메시(카메라 따라다니는 큰 평면)는 그대로 두고 재질만 새 셰이더로 교체(옛 재질은 ocean.userData.oldMat 에 보관).
 - 반사: 수면(y=0) 기준 거울 카메라로 장면(지형·구름·하늘·기체·건물)을 저해상도로 그려 파도 노멀로 일렁이게 섞음.
   모바일은 2프레임마다, 그래픽 '낮음'은 반사 끔(하늘 근사 반사만).
 - 수심: 육지 마스크 → 거리 변환 → 해안에서 멀어질수록 깊어지는 해저(대륙붕 경사 ~3%, 최대 250m).
   얕은 곳은 모래 바닥·물결 무늬(코스틱), 깊어질수록 청록 → 남색. 해안선 흰 거품.
 ?nowater 로 끄기. */
(function(){'use strict';
if(/[?&]nowater/.test(location.search)||typeof ocean==='undefined'||!ocean||!ocean.material||!ocean.material.uniforms)return;
const MOB=matchMedia('(pointer:coarse)').matches,LOW=typeof GFX!=='undefined'&&GFX==='low';
const U0=ocean.material.uniforms,BX=U0.bx.value.clone();
/* ---- 수심 텍스처: 해안 거리 변환 ---- */
const DW=MOB?384:640,DH=Math.round(DW*BX.w/BX.z),N=DW*DH,land=new Uint8Array(N),dist=new Float32Array(N),cx=BX.z/DW,cz=BX.w/DH;
for(let j=0;j<DH;j++)for(let i=0;i<DW;i++){const h=terrain(BX.x+(i+.5)*cx,BX.y+(j+.5)*cz);land[j*DW+i]=h>-.3?1:0}
const INF=1e9;for(let k=0;k<N;k++)dist[k]=land[k]?0:INF;
const a1=Math.hypot(cx,0)||cx,b1=cz,d1=Math.hypot(cx,cz);
for(let j=0;j<DH;j++)for(let i=0;i<DW;i++){const k=j*DW+i;let d=dist[k];if(!d)continue;
 if(i>0)d=Math.min(d,dist[k-1]+a1);if(j>0){d=Math.min(d,dist[k-DW]+b1);if(i>0)d=Math.min(d,dist[k-DW-1]+d1);if(i<DW-1)d=Math.min(d,dist[k-DW+1]+d1)}dist[k]=d}
for(let j=DH-1;j>=0;j--)for(let i=DW-1;i>=0;i--){const k=j*DW+i;let d=dist[k];if(!d)continue;
 if(i<DW-1)d=Math.min(d,dist[k+1]+a1);if(j<DH-1){d=Math.min(d,dist[k+DW]+b1);if(i<DW-1)d=Math.min(d,dist[k+DW+1]+d1);if(i>0)d=Math.min(d,dist[k+DW-1]+d1)}dist[k]=d}
const dd=new Uint8Array(N*4),DMAX=250;
for(let k=0;k<N;k++){const d=dist[k]>=INF?4e4:dist[k],dep=land[k]?0:Math.min(DMAX,1.2+d*.028+Math.pow(Math.max(0,d-2500)*.004,1.6));
 const v=Math.sqrt(dep/DMAX);dd[k*4]=Math.round(v*255);dd[k*4+1]=Math.round(Math.min(1,d/600)*255);dd[k*4+3]=255}
const DT=new THREE.DataTexture(dd,DW,DH,THREE.RGBAFormat);DT.minFilter=DT.magFilter=THREE.LinearFilter;DT.needsUpdate=true;
const WATER=window.WATER={depthAt(x,z){const i=Math.floor((x-BX.x)/cx),j=Math.floor((z-BX.y)/cz);if(i<0||j<0||i>=DW||j>=DH)return DMAX;const v=dd[(j*DW+i)*4]/255;return v*v*DMAX},refl:!LOW,DMAX};

/* ---- 반사 렌더 타깃 ---- */
const rt=new THREE.WebGLRenderTarget(16,16,{type:THREE.HalfFloatType,colorSpace:THREE.LinearSRGBColorSpace});rt.texture.generateMipmaps=false;
const mc=new THREE.PerspectiveCamera(),TM=new THREE.Matrix4(),clipP=[new THREE.Plane(new THREE.Vector3(0,1,0),.35)],v1=new THREE.Vector3(),v2=new THREE.Vector3(),sz=new THREE.Vector2();
const UN={tRefl:{value:rt.texture},tm:{value:TM},useR:{value:0},dm2:{value:DT},wind:{value:.35},rain:{value:0},cam:{value:new THREE.Vector3()},dm3:{value:DT},bx3:{value:new THREE.Vector4(0,0,0,0)}};
const mat=new THREE.ShaderMaterial({polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:8,uniforms:Object.assign({},U0,UN),
 vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`uniform float t,night,useR,wind,rain;uniform vec3 sun,top,mid,hor,sunCol,fogC;uniform sampler2D dm2,tRefl,dm3;uniform vec4 bx,bx3;uniform mat4 tm;varying vec3 vW;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),u.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),u.x),u.y);}
vec2 vg(vec2 p){float e=.07;return vec2(vn(p+vec2(e,0.))-vn(p-vec2(e,0.)),vn(p+vec2(0.,e))-vn(p-vec2(0.,e)))/(2.*e);}
vec2 wv(vec2 p,vec2 d,float k,float sp,float a,float dist){d=normalize(d);float f=1.-smoothstep(6.2832/k*10.,6.2832/k*45.,dist);float ph=dot(p,d)*k+t*sp;return d*(cos(ph)+.35*cos(2.*ph+1.3))*a*f;}
float ifb(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*abs(vn(p)*2.-1.);p=p*2.1+vec2(3.1,7.7);a*=.5;}return s;}
void main(){
 vec3 Vv=cameraPosition-vW;float dist=length(Vv);vec3 V=Vv/dist;vec2 p=vW.xz;
 vec2 uv=(p-bx.xy)/bx.zw;float dep=1.,sd0=1.;
 if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){vec4 q=texture2D(dm2,uv);dep=q.r;sd0=q.g;}else if(bx3.z>0.){vec2 u3=(p-bx3.xy)/bx3.zw;if(u3.x>0.&&u3.x<1.&&u3.y>0.&&u3.y<1.){vec4 q=texture2D(dm3,u3);dep=q.r;sd0=q.g;}}
 float dm=dep*dep*250.;
 float calm=mix(.3,1.,smoothstep(0.,6.,dm));float A=(.55+wind*1.1)*calm;
 vec2 g=vec2(0.);
 g+=wv(p,vec2(1.,.35),.021,.62,.07,dist);g+=wv(p,vec2(-.4,1.),.037,.85,.06,dist);g+=wv(p,vec2(.8,-.7),.07,1.2,.05,dist);
 g+=wv(p,vec2(-.9,-.5),.13,1.7,.042,dist);g+=wv(p,vec2(.3,.95),.24,2.3,.035,dist);g+=wv(p,vec2(-.7,.6),.47,3.1,.028,dist);g+=wv(p,vec2(.95,.2),.9,4.3,.02,dist);
 float lf=1.-smoothstep(40.,900.,dist),mf=1.-smoothstep(300.,4000.,dist);
 g+=vg(p*.045+vec2(t*.05,t*.03))*.09*mf;g+=vg(p*.22+vec2(-t*.13,t*.09))*.07*lf;g+=vg(p*.9+vec2(t*.4,-t*.3))*.05*(1.-smoothstep(20.,250.,dist));
 if(rain>0.){vec2 rc=p*2.3;vec2 ci=floor(rc);float rr=h2(ci+floor(t*2.));float ph=fract(t*2.+rr);vec2 o=fract(rc)-.5-(vec2(h2(ci+7.),h2(ci+3.))-.5)*.5;float rd=length(o);g+=o/max(rd,.01)*sin(rd*40.-ph*20.)*(1.-ph)*.06*rain*(1.-smoothstep(10.,120.,dist))*step(.4,rr);}
 g*=A;
 vec3 N=normalize(vec3(-g.x,1.,-g.y));
 // 먼 곳은 노멀 평탄화(반짝임 노이즈 방지), 대신 거칠기 증가
 float far=smoothstep(800.,9000.,dist);N=normalize(mix(N,vec3(0.,1.,0.),far*.6));
 float nv=max(dot(N,V),0.);float F=.02+.98*pow(1.-nv,5.);F=mix(F,F*.75,far);
 vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sn=normalize(sun);
 vec3 sky=mix(hor,mid,pow(smoothstep(0.,.5,R.y),.6));sky=mix(sky,top,smoothstep(.15,.9,R.y));
 vec3 refl=sky;
 if(useR>.5){vec4 c=tm*vec4(vW,1.);vec2 ru=c.xy/c.w;ru+=N.xz*.045*(1.-far*.7)/(1.+dist*.0006);ru=clamp(ru,.001,.999);vec3 rc=texture2D(tRefl,ru).rgb;refl=mix(sky,rc,.92);}
 // 물 몸체 색: 얕은 청록 → 깊은 남색, 얕은 곳은 모래 바닥 + 코스틱
 vec3 shal=vec3(.10,.55,.55),midc=vec3(.03,.30,.40),deep=vec3(.006,.06,.14);
 vec3 wc=mix(shal,midc,smoothstep(1.5,18.,dm));wc=mix(wc,deep,smoothstep(14.,120.,dm));
 float caus=pow(ifb(p*.35+vec2(t*.15,t*.1)),2.)*(1.-smoothstep(.5,7.,dm))*(1.-smoothstep(30.,300.,dist));
 vec3 sand=vec3(.78,.72,.55)*(.8+.2*vn(p*.08));wc=mix(sand*.9,wc,smoothstep(.2,4.5,dm));wc+=caus*.35*vec3(.8,1.,.9)*clamp(sn.y,0.,1.);
 float day=.35+.65*clamp(sn.y*1.6,0.,1.);wc*=day*(1.-night*.85);
 // 파도 마루 산란(투과광)
 float crest=clamp((g.x+g.y)*2.5,0.,1.);wc+=vec3(.02,.12,.10)*crest*pow(max(dot(-V,sn),0.)*.5+.5,3.)*day;
 vec3 col=mix(wc,refl,F);
 // 태양 반사: GGX 근사, 거리 멀수록 거칠게(반짝이는 길)
 vec3 H=normalize(sn+V);float nh=max(dot(N,H),0.);float rough=mix(.05,.24,far)+wind*.06;float a2=rough*rough;float dn=nh*nh*(a2-1.)+1.;float D=a2/(3.1416*dn*dn);
 col+=sunCol*D*F*.9*(1.-night*.95)*smoothstep(-.02,.08,sn.y)*min(1.,dot(N,sn)*4.+.2);
 // 해안 거품 + 바람 흰파도
 float sh=1.-smoothstep(.0,.06,sd0);float fo=sh*(.5+.5*sin(sd0*160.-t*1.8+vn(p*.04)*6.))*(.55+.45*vn(p*.35+t*.25));
 float wcap=smoothstep(.62,.9,vn(p*.012+t*.02)*.6+vn(p*.07-t*.05)*.4)*smoothstep(.45,1.,wind)*(1.-far);
 col=mix(col,vec3(.93,.97,1.)*day,clamp(fo*.85+wcap*.6,0.,1.)*(1.-night*.7));
 col=mix(col,fogC,smoothstep(1800.,14000.,dist));
 gl_FragColor=vec4(col,1.);}`});
mat.uniforms.cam.value=C.position;
ocean.userData.oldMat=ocean.material;ocean.material=mat;WATER.mat=mat;WATER.U=UN;
// 바다 평면을 넓혀 수평선 끝이 끊기지 않게(기존 40km → 120km)
try{ocean.scale.set(3,1,3)}catch(e){}

/* ---- 반사 렌더 (ocean.onBeforeRender) ---- */
let busy=false,fr=0;const FULLR=/[?&]fullrefl/.test(location.search);
ocean.onBeforeRender=function(r,scene,cam){
 if(!WATER.refl||busy||cam!==C)return;
 if(cam.position.y<.5){UN.useR.value=0;return}
 {const sp=typeof st!=='undefined'&&st&&st.v?st.v.length():0;WATER.fast=sp>(WATER.fast?75:90)}
 if((MOB||!FULLR)&&!WATER.fast&&(fr++&1))return; // 반사는 2프레임에 1번 갱신(직전 반사 텍스처와 그때의 변환행렬을 그대로 써서 어긋남 없음). ?fullrefl 이면 매 프레임
 busy=true;
 try{r.getDrawingBufferSize(sz);const k=MOB?.33:(WATER.fast?.44:.5),w=Math.max(64,sz.x*k|0),h=Math.max(64,sz.y*k|0);if(rt.width!==w||rt.height!==h)rt.setSize(w,h);
  cam.updateMatrixWorld();mc.copy(cam);
  // 거울 카메라 (y=0 평면 기준)
  v1.setFromMatrixPosition(cam.matrixWorld);mc.position.set(v1.x,-v1.y,v1.z);
  v2.set(0,0,-1).transformDirection(cam.matrixWorld).add(v1);mc.up.set(0,1,0).transformDirection(cam.matrixWorld);mc.up.y*=-1;
  mc.lookAt(v2.x,-v2.y,v2.z);mc.updateMatrixWorld();mc.projectionMatrix.copy(cam.projectionMatrix);
  TM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);TM.multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
  const ov=ocean.visible,old=r.getRenderTarget(),oc=r.clippingPlanes,sh=r.shadowMap.autoUpdate,xr=r.xr.enabled,fog=scene.fog;
  ocean.visible=false;r.clippingPlanes=clipP;r.shadowMap.autoUpdate=false;r.xr.enabled=false;
  if(typeof dome!=='undefined'&&dome)dome.position.copy(mc.position);
  r.setRenderTarget(rt);r.state.buffers.depth.setMask(true);if(r.autoClear===false)r.clear();
  r.render(scene,mc);
  r.setRenderTarget(old);r.clippingPlanes=oc;r.shadowMap.autoUpdate=sh;r.xr.enabled=xr;ocean.visible=ov;scene.fog=fog;
  if(typeof dome!=='undefined'&&dome)dome.position.copy(cam.position);
  UN.useR.value=1}
 catch(e){console.warn('[ocean] 반사 실패',e);WATER.refl=false;UN.useR.value=0}
 finally{busy=false}};
// 날씨 → 바람/파고/빗방울
setInterval(()=>{try{let w=.35,rn=0;if(window.WXP&&WXP.here){const h=WXP.here();w=.3+(h.T.p||0)*.55*Math.min(1,h.int+.2)+(h.k==='TS'?.25:0);rn=h.T.rain?Math.min(1,h.int):0}
 if(window.WX&&WX.vec&&typeof P!=='undefined'&&P){const W=new THREE.Vector3();WX.vec(W,P.position,0,50,1);w=Math.max(w,Math.min(1,W.length()/16))}UN.wind.value+=(Math.min(1,w)-UN.wind.value)*.2;UN.rain.value=rn}catch(e){}},500);
WATER.set=v=>{WATER.refl=!!v;UN.useR.value=0};
console.info('[ocean] 반사 '+(WATER.refl?'ON':'OFF')+' · 수심 '+DW+'x'+DH);
})();

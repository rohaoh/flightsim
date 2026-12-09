/* ===== 공항 투광등: 실시간 스포트 조명 대신 바닥 빛 웅덩이 =====
 - 투광등 10개(SPOTS)가 모든 재질의 셰이더에 매 픽셀 계산돼 GPU 를 많이 씀(M1 에서 약 7ms).
 - 조명 계산에서는 빼고, 각 투광등이 비추는 바닥(타깃 높이 평면)에 같은 공식으로 빛을 더하는 원판을 그림:
   스포트 원뿔 각도·반그림자(penumbra)·거리 감쇠(decay 2, cutoff)·밝기(intensity) 그대로, 바닥 반사율은 콘크리트 기준.
 - 위치·밝기는 기존 spotUpd 가 매 프레임 SPOTS 에 넣는 값을 그대로 따라감(가까운 마스트 10개, 낮/밤 밝기).
 - 바닥 외(주기된 비행기·건물 벽)에는 투광등 빛이 안 비침. ?livespots 로 예전 실시간 조명. */
(function(){
if(/[?&]livespots/.test(location.search))return;
if(typeof SPOTS==='undefined'||!SPOTS.length)return;
const ALB=.35; // 에이프런 콘크리트 반사율(대략)
const VS=`varying vec3 vW;varying float vD;
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mv=viewMatrix*w;vD=-mv.z;gl_Position=projectionMatrix*mv;}`;
const FS=`uniform vec3 uPos,uDir,uCol;uniform float uI,uDist,uCone,uPen,uAlb,uFogA,uFogB,uFogT;varying vec3 vW;varying float vD;
float p4(float x){float y=x*x;return y*y;}
void main(){vec3 L=uPos-vW;float d=length(L);vec3 l=L/d;
 float nl=max(l.y,0.);float ac=dot(-l,uDir);float sp=smoothstep(uCone,uPen,ac);
 float att=1./max(d*d,.01);att*=pow(clamp(1.-p4(d/uDist),0.,1.),2.);
 vec3 c=uCol*uI*att*sp*nl*uAlb*.31830988;
 float f=0.;if(uFogT>.5&&uFogT<1.5)f=smoothstep(uFogA,uFogB,vD);else if(uFogT>1.5)f=1.-exp(-uFogA*uFogA*vD*vD);
 c*=1.-f;if(max(c.r,max(c.g,c.b))<1e-5)discard;gl_FragColor=vec4(c,1.);}`;
const G=new THREE.CircleGeometry(1,48);G.rotateX(-Math.PI/2);
const pools=SPOTS.map(l=>{
 const m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false,
  polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
  uniforms:{uPos:{value:new THREE.Vector3()},uDir:{value:new THREE.Vector3(0,-1,0)},uCol:{value:new THREE.Color()},uI:{value:0},uDist:{value:170},uCone:{value:0},uPen:{value:0},uAlb:{value:ALB},uFogA:{value:0},uFogB:{value:1},uFogT:{value:0}}});
 const o=new THREE.Mesh(G,m);o.name='lightPool';o.visible=false;o.renderOrder=1;o.frustumCulled=true;o.matrixAutoUpdate=false;S.add(o);
 // 실제 조명은 조명 계산에서 영구 제외(레이어 31, 조명 정리 모듈도 건너뜀)
 l.userData.lpad=1;l.layers.disableAll();l.layers.enable(31);
 return {l,o,m}});
// 조명 정리(99d)가 이 모듈보다 먼저 목록을 만들었으면(로딩 중 첫 렌더가 먼저 돈 경우) 투광등이 목록에 남아 레이어 0 을 다시 켠다 →
// 실시간 스포트가 켜진 채 웅덩이도 그려지고, 나중에 목록을 다시 만들 때 스포트 개수가 바뀌어 셰이더 약 230개가 재컴파일됐다(측정). 목록에서 빼 둔다.
try{if(window.PERF_LIGHT&&PERF_LIGHT.list)PERF_LIGHT.list=PERF_LIGHT.list.filter(l=>!l.userData.lpad)}catch(e){}
const D=new THREE.Vector3(),T=new THREE.Vector3();
function upd(){const fg=S.fog;let ft=0,fa=0,fb=1;if(fg){if(fg.isFogExp2){ft=2;fa=fg.density}else{ft=1;fa=fg.near;fb=fg.far}}
 for(const p of pools){const l=p.l,u=p.m.uniforms;if(!(l.intensity>0)){p.o.visible=false;continue}
  l.updateMatrixWorld();l.target.updateMatrixWorld();l.getWorldPosition(u.uPos.value);l.target.getWorldPosition(T);
  D.copy(T).sub(u.uPos.value);const len=D.length();if(len<1e-4){p.o.visible=false;continue}u.uDir.value.copy(D).multiplyScalar(1/len);
  u.uCol.value.copy(l.color);u.uI.value=l.intensity;u.uDist.value=l.distance;u.uCone.value=Math.cos(l.angle);u.uPen.value=Math.cos(l.angle*(1-l.penumbra));
  u.uFogT.value=ft;u.uFogA.value=fa;u.uFogB.value=fb;
  // 바닥 평면(타깃 높이)에서 빛이 닿는 범위만큼 원판
  const h=Math.max(0,u.uPos.value.y-T.y),r=Math.sqrt(Math.max(1,l.distance*l.distance-h*h));
  p.o.matrix.makeScale(r,1,r);p.o.matrix.setPosition(u.uPos.value.x,T.y+.05,u.uPos.value.z);p.o.matrixWorldNeedsUpdate=true;p.o.visible=true}}
const _r=R.render;let bz=false;
R.render=function(sc,cam){if(!bz&&sc===S){bz=true;try{upd()}catch(e){}bz=false}return _r.apply(this,arguments)};
window.LPOOL={pools,ALB};
})();

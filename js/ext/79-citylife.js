/* ===== 도시의 밤: 구역별 정전·불빛 변화 + 높은 건물 항공장애등 =====
 1) 구역별 전력: 도시를 약 240m 구역으로 나눠 구역마다 켜짐 정도(0 = 완전히 꺼짐 ~ 1 = 전부 켜짐)를 갖는다.
    처음엔 구역의 약 12%가 정전, 약 15%는 어둑하고, 도시 전체가 정전인 도시도 가끔 있다(약 6%).
    비행 중에도 몇 초~수십 초마다 무작위 구역이 꺼지거나 다시 켜진다(2~4초에 걸쳐 서서히). 건물 창문 빛(셰이더 인스턴스 속성 aLit)과 먼 곳 빛 번짐(점)이 같이 바뀐다.
 2) 항공장애등: 지붕 높이 75m 이상 건물 옥상에 빨간 등이 밤·해질녘에 켜지고 천천히 깜빡인다(약 30회/분, 도시 안의 건물은 같은 박자로 깜빡). 정전 구역에서도 비상전원이라 켜져 있다. 점 한 묶음(그리기 호출 1번)이고 12km 밖에서는 안 보인다.
 `?nocitylife` 로 끈다. */
(function(){'use strict';
if(/[?&]nocitylife/.test(location.search)||typeof THREE==='undefined'||typeof S==='undefined'||typeof cityM==='undefined'||typeof blds==='undefined'||typeof CITY==='undefined')return;
const DS=240,dk=(x,z)=>Math.floor(x/DS)+','+Math.floor(z/DS);
const hash=(a,b)=>{const n=Math.sin(a*127.1+b*311.7+(typeof SEED!=='undefined'?SEED:1)*.0291)*43758.5453;return n-Math.floor(n)};
const cityOf=(x,z)=>{for(let i=0;i<CITY.length;i++){const c=CITY[i];if(Math.abs(x-c[0])<=c[2]+60&&Math.abs(z-c[1])<=c[3]+60)return i}return -1};
const dist=new Map();
function district(x,z){const k=dk(x,z);let d=dist.get(k);if(!d){const ci=cityOf(x,z),r=Math.random(),cityOut=ci>=0&&hash(ci,7.7)<.06;
  const v=cityOut?0:r<.12?0:r<.27?.18+Math.random()*.3:1;d={cur:v,tg:v,ix:[],px:[],ci};dist.set(k,d)}return d}
// ----- 건물 창문: 인스턴스마다 aLit -----
const meshes=[];
S.traverse(o=>{if(o.isInstancedMesh&&Array.isArray(o.material)&&cityM.includes(o.material[0]))meshes.push(o)});
const sides=new Set(meshes.map(m=>m.material[0]));
sides.forEach(m=>{const prev=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{if(prev)prev(sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aLit;varying float vLit;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLit=aLit;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLit;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vLit;')};
 const key=m.customProgramCacheKey?m.customProgramCacheKey():'';m.customProgramCacheKey=()=>key+'|citylife';m.needsUpdate=true});
for(const im of meshes){const n=im.count,mt=im.instanceMatrix.array,g=im.geometry.clone();
 const at=new THREE.InstancedBufferAttribute(new Float32Array(n).fill(1),1);at.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aLit',at);im.geometry=g;
 for(let i=0;i<n;i++){const d=district(mt[i*16+12],mt[i*16+14]);d.ix.push([at,i]);at.array[i]=d.cur}at.needsUpdate=true}
// ----- 먼 곳 빛 번짐(점): 도시 안 점의 색을 구역 값으로 곱함 -----
let glow=null;
if(typeof GLO!=='undefined'&&GLO&&GLO.geometry&&GLO.geometry.attributes.cl&&GLO.geometry.attributes.position){const P=GLO.geometry.attributes.position.array,C=GLO.geometry.attributes.cl,base=new Float32Array(C.array),n=P.length/3;
 for(let i=0;i<n;i++){const x=P[i*3],z=P[i*3+2];if(cityOf(x,z)<0)continue;const d=district(x,z);d.px.push(i)}
 glow={C,base}}
// 현재 값 적용
function apply(d){for(const[at,i]of d.ix)at.array[i]=d.cur;if(glow)for(const i of d.px){glow.C.array[i*3]=glow.base[i*3]*d.cur;glow.C.array[i*3+1]=glow.base[i*3+1]*d.cur;glow.C.array[i*3+2]=glow.base[i*3+2]*d.cur}}
const dirty=new Set();for(const d of dist.values())if(d.ix.length||d.px.length)apply(d);
for(const im of meshes)im.geometry.attributes.aLit.needsUpdate=true;if(glow)glow.C.needsUpdate=true;
let lastEv=0,nextEv=performance.now()/1000+8,lastT=performance.now()/1000;
setInterval(()=>{
 const t=performance.now()/1000,dt=Math.min(1,t-lastT);lastT=t;
 if(typeof inMenu!=='undefined'&&inMenu)return;
 // 무작위 사건: 구역 하나(가끔 둘)가 꺼지거나 켜짐
 if(t>nextEv){nextEv=t+4+Math.random()*30;const keys=[...dist.keys()].filter(k=>dist.get(k).ix.length>4),n=Math.random()<.25?2:1;
  for(let q=0;q<n&&keys.length;q++){const d=dist.get(keys[Math.random()*keys.length|0]),r=Math.random();d.tg=d.cur<.5?(r<.7?1:.3):(r<.45?0:r<.65?.25:1)}}
 for(const d of dist.values()){if(d.cur===d.tg)continue;const s=dt*.3;d.cur=Math.abs(d.tg-d.cur)<=s?d.tg:d.cur+Math.sign(d.tg-d.cur)*s;apply(d);dirty.add(d)}
 if(dirty.size){for(const im of meshes)im.geometry.attributes.aLit.needsUpdate=true;if(glow)glow.C.needsUpdate=true;dirty.clear()}
},250);
// ----- 항공장애등 -----
const pos=[],ph=[],tall=[];
blds.forEach(a=>{for(const b of a){const gh=Math.max(0,terrain(b[0],b[2])),h=b[1]-gh;if(h>=75&&b[3]>=7){pos.push(b[0],b[1]+2.2,b[2]);ph.push(cityOf(b[0],b[2])*.37+(h>120?0:.5));tall.push(h)}}});
if(pos.length){
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aPh',new THREE.Float32BufferAttribute(ph,1));g.setAttribute('aH',new THREE.Float32BufferAttribute(tall,1));
 const U={uT:{value:0},uN:{value:0},uS:{value:innerHeight}};
 const m=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,
  vertexShader:'attribute float aPh;attribute float aH;uniform float uT,uN,uS;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float d=-mv.z;float f=fract(uT*.5+aPh);float fl=smoothstep(0.,.12,f)*(1.-smoothstep(.34,.5,f));float steady=step(120.,aH)*.45;vA=uN*clamp(fl+steady,0.,1.)*(1.-smoothstep(6000.,12000.,d));gl_PointSize=clamp(projectionMatrix[1][1]*uS*.5*2.2/max(d,1.),2.5,20.);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying float vA;void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.;float a=smoothstep(1.,.0,r);a*=a;if(vA*a<.004)discard;gl_FragColor=vec4(vec3(1.,.07,.04)*3.2,a*vA);}'});
 const pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.renderOrder=6;pts.visible=false;S.add(pts);
 addEventListener('resize',()=>{U.uS.value=innerHeight});
 const tick=()=>{requestAnimationFrame(tick);U.uT.value=performance.now()/1000;const n=typeof NI==='number'?NI:0;U.uN.value=Math.min(1,Math.max(0,(n-.1)/.3));pts.visible=U.uN.value>.01&&!(typeof inMenu!=='undefined'&&inMenu)};requestAnimationFrame(tick)}
})();

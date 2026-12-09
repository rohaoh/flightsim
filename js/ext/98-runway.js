/* ===== 활주로 고해상도: 표시(마킹)·글자를 셰이더로 그려 어느 거리에서도 선명 =====
 - 기존 캔버스 텍스처(256px 폭)는 60m 폭에 픽셀이 4개뿐이라 글자·줄이 뭉개짐 →
   활주로 면 좌표로 ICAO 규격 표시를 직접 계산(가장자리 부드럽게 처리 = 계단 없음):
   가장자리선, 중심선(30m 칠/20m 간격), 임계값 피아노 건반(폭에 맞춘 개수), 지정번호(+L/R, 고해상 글자 아틀라스),
   조준점(400m), 접지구역(150~900m 3·3·2·2·1·1쌍), 양 끝 대칭.
 - 아스팔트: 월드 좌표 잡음(골재 결·보수 패치·이음선) + 접지구역 타이어 고무 자국 + 중앙 기름 얼룩.
 - 지정번호는 실제 활주로 방향(자북 무시, 진북 기준)에서 계산.
 - 기존 재질은 mesh.userData.oldMat 에 보관(?norwy 로 끄기). */
(function(){'use strict';
if(/[?&]norwy/.test(location.search))return;
// 글자 아틀라스: 0-9 L R C (13칸)
const CH='0123456789LRC',GW=128,GH=192,AT=(()=>{const c=document.createElement('canvas');c.width=GW*13;c.height=GH;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);
 g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='bold 196px "Arial Narrow",Arial,Helvetica,sans-serif';
 for(let i=0;i<13;i++){g.save();g.translate(i*GW+GW/2,GH/2+8);g.scale(.82,1);g.fillText(CH[i],0,0);g.restore()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=typeof MAXA!=='undefined'?MAXA:8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t})();
const GI=ch=>ch==null||ch===''?-1:CH.indexOf(ch);
const V=new THREE.Vector3();
function desig(m){m.updateMatrixWorld(true);V.set(0,0,-1).transformDirection(m.matrixWorld);let hd=(Math.atan2(V.x,-V.z)*180/Math.PI+360)%360;let a=Math.round(hd/10)%36;if(a===0)a=36;let b=(a+18)%36;if(b===0)b=36;return[a,b]}
const FRAG=`
float rwR(vec2 p,vec2 a,vec2 b){vec2 w=max(fwidth(p),vec2(1e-4));vec2 lo=smoothstep(a-w*.5,a+w*.5,p),hi=1.-smoothstep(b-w*.5,b+w*.5,p);return lo.x*lo.y*hi.x*hi.y;}
float rwG(float id,vec2 p,vec2 a,vec2 b){if(id<0.)return 0.;vec2 q=(p-a)/(b-a);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return smoothstep(.35,.65,texture2D(rwAt,vec2((id+q.x)/13.,q.y)).r);}
float rwEnd(vec2 p,float g0,float g1,float gl){float w2=rwW*.5,m=0.;
 m=max(m,rwR(p,vec2(-w2+1.2,0.),vec2(-w2+2.1,rwL)));m=max(m,rwR(p,vec2(w2-2.1,0.),vec2(w2-1.2,rwL)));
 // 피아노 건반
 float sx=abs(p.x),n=floor((w2-3.)/3.6);if(p.y>6.&&p.y<36.&&sx>1.8&&sx<1.8+n*3.6){float k=mod(sx-1.8,3.6);m=max(m,rwR(vec2(k,p.y),vec2(0.,6.),vec2(1.8,36.)));}
 // 지정번호: 글자(L/R) 가까이, 숫자 그 너머 (진입 방향에서 읽힘)
 float gh=11.,gw=5.;float yL=48.,yN=gl>=0.?yL+gh+3.:yL;
 m=max(m,rwG(gl,p,vec2(-gw*.5,yL),vec2(gw*.5,yL+gh)));
 if(g0>=0.){m=max(m,rwG(g0,p,vec2(-gw-.4,yN),vec2(-.4,yN+gh)));m=max(m,rwG(g1,p,vec2(.4,yN),vec2(gw+.4,yN+gh)));}else m=max(m,rwG(g1,p,vec2(-gw*.5,yN),vec2(gw*.5,yN+gh)));
 // 조준점
 m=max(m,rwR(vec2(sx,p.y),vec2(9.,400.),vec2(15.,445.)));
 // 접지구역
 for(int i=0;i<6;i++){float y0=150.+float(i)*150.;if(abs(y0-400.)<1.)continue;float np=i<2?3.:i<4?2.:1.;if(p.y>y0&&p.y<y0+22.5){float k=sx-4.5;if(k>0.&&k<np*3.4){float kk=mod(k,3.4);m=max(m,rwR(vec2(kk,p.y),vec2(0.,y0),vec2(1.8,y0+22.5)));}}}
 return m;}
`;
const mats=new Map();
function mkMat(old,w,len,A,B){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.72,metalness:0,envMapIntensity:.5,polygonOffset:true,polygonOffsetFactor:old.polygonOffsetFactor||-4,polygonOffsetUnits:old.polygonOffsetUnits||-4});
 const a=String(A).padStart(2,'0'),b=String(B).padStart(2,'0');
 const WET=window.RWWET||(window.RWWET={value:0}),u={rwWet:WET,rwAt:{value:AT},rwW:{value:w},rwL:{value:len},rwA:{value:new THREE.Vector3(GI(a[0]),GI(a[1]),GI(A.suf))},rwB:{value:new THREE.Vector3(GI(b[0]),GI(b[1]),GI(B.suf))}};
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vRU;varying vec3 vRWP;').replace('#include <uv_vertex>','#include <uv_vertex>\nvRU=uv;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvRWP=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vRU;varying vec3 vRWP;uniform sampler2D rwAt;uniform float rwW,rwL,rwWet;uniform vec3 rwA,rwB;\nfloat rH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat rN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rH(i),rH(i+vec2(1.,0.)),f.x),mix(rH(i+vec2(0.,1.)),rH(i+vec2(1.,1.)),f.x),f.y);}'+FRAG)
  .replace('#include <map_fragment>',`{
   vec2 p=vec2((vRU.x-.5)*rwW,vRU.y*rwL);vec2 q=vec2(-p.x,rwL-p.y);vec2 wp=vRWP.xz;float dd=length(vRWP-cameraPosition);
   float n1=rN(wp*1.9),n2=rN(wp*.31+3.7),n3=rN(wp*.045+9.1);
   vec3 asp=vec3(.205,.212,.225)*(.86+.12*n2+.1*n3)*(1.+(n1-.5)*.16*(1.-smoothstep(30.,250.,dd)));
   // 보수 패치(조금 더 진한 사각형), 가로 이음선
   float pt=step(.86,rH(floor(vec2(p.x/9.,p.y/14.))+3.));asp*=1.-pt*.12;
   float jt=1.-smoothstep(0.,.08,abs(fract(p.y/25.)-.5)*25.-12.4);asp*=1.-jt*.25*(1.-smoothstep(60.,400.,dd));
   // 타이어 고무 자국: 접지구역(양 끝 120~900m) 중앙 ±8m
   float rub=0.;for(int e=0;e<2;e++){float y=e==0?p.y:q.y;rub=max(rub,smoothstep(100.,260.,y)*(1.-smoothstep(650.,1000.,y)));}
   rub*=(1.-smoothstep(5.,11.,abs(p.x)))*(.55+.45*rN(vec2(p.x*1.3,p.y*.05)));asp=mix(asp,vec3(.05,.05,.055),rub*.75);
   float oil=(1.-smoothstep(.4,2.2,abs(p.x)))*.25*rN(vec2(p.x,p.y*.3));asp*=1.-oil;
   float mk=max(rwEnd(p,rwA.x,rwA.y,rwA.z),rwEnd(q,rwB.x,rwB.y,rwB.z));
   if(p.y>90.&&p.y<rwL-90.){float c=mod(p.y-90.,50.);mk=max(mk,rwR(vec2(p.x,c),vec2(-.45,0.),vec2(.45,30.)));}
   vec3 paint=vec3(.86,.87,.86)*(.9+.1*n1)*(1.-rub*.55);
   diffuseColor.rgb*=mix(asp,paint,mk*.96)*(1.-rwWet*.38*(1.-mk*.5));}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor-.08,0.,1.);\n{float pd=smoothstep(.52,.68,rN(vRWP.xz*vec2(.07,.16)+vec2(5.3,1.7))*.65+rN(vRWP.xz*.6)*.35)*rwWet;roughnessFactor=mix(roughnessFactor,.07,pd*.7);roughnessFactor=mix(roughnessFactor,.2,rwWet*.5);}')};
 m.customProgramCacheKey=()=>'rwy3';return m}
function run(){let n=0;S.traverse(o=>{if(!o.isMesh||o.userData.rwy2)return;const m=o.material,g=o.geometry;
 if(!m||!m.map||!m.map.image||m.map.image.width!==256||!(m.map.image.height>=2048))return;
 if(!g||g.type!=='PlaneGeometry'||!g.parameters||g.parameters.height<800)return;
 const w=g.parameters.width,len=g.parameters.height;const[a,b]=desig(o);
 // L/R: 같은 공항의 나란한 활주로 중 위치로 판단(서쪽 = L, 진입 방향 기준)
 o.updateMatrixWorld(true);const wp=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);let suf=null;
 try{const host=RW.reduce((best,r)=>Math.hypot(r.x-wp.x,r.z-wp.z)<Math.hypot(best.x-wp.x,best.z-wp.z)?r:best,RW[0]);const par=RWA.filter(r=>(r===host||r.p===host));
  if(par.length>1&&Math.abs(o.rotation.y)<.01){const xs=par.map(r=>r.x).sort((x,y)=>x-y),i=xs.findIndex(x=>Math.abs(x-wp.x)<5);if(i>=0)suf=par.length===2?(i===0?'L':'R'):(i===0?'L':i===xs.length-1?'R':'C')}}catch(e){}
 const inv={L:'R',R:'L',C:'C'};const A={valueOf:()=>a,toString:()=>String(a),suf:suf},B={valueOf:()=>b,toString:()=>String(b),suf:suf?inv[suf]:null};
 o.userData.oldMat=m;o.material=mkMat(m,w,len,A,B);o.userData.rwy2=1;n++});return n}
let tries=0;const iv=setInterval(()=>{try{const n=run();if(n)console.info('[runway] 셰이더 활주로 '+n+'개');if(++tries>20)clearInterval(iv)}catch(e){console.warn('[runway]',e);clearInterval(iv)}},1500);
window.RWY2={run};
})();

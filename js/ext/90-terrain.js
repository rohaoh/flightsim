/* ===== 지형: 거리 LOD + 근거리 디테일 텍스처 혼합 =====
 1) 거리 LOD: 지형 덩어리(2km)마다 같은 정점 격자를 쓰는 인덱스 3단계(1·2·4칸 간격)를 두고, 카메라와의 거리로 바꿔 끼운다.
    단계가 다른 이웃 사이 틈은 덩어리 안쪽 경계에 '치마(skirt)'를 내려 가린다(지도 바깥 가장자리는 제외).
    정점·색·법선은 그대로라 색/조명은 변하지 않고 먼 곳의 삼각형 수만 줄어든다. 충돌·고도는 terrain() 함수라 영향 없음.
 2) 디테일: 풀(결이 있는 잔무늬)·흙/모래(물결)·미세 요철(범프) 텍스처를 월드 좌표로 두 배율 혼합,
    정점색(풀/모래/기타)에 따라 섞고 1.5km 밖에서는 서서히 사라짐. 기존 4단계 질감·암벽 처리는 그대로 둔다.
 ?noterrlod 로 LOD 끄기. */
(function(){
if(typeof tMat==='undefined'||typeof CS==='undefined')return;
const MOB=TMB0,LOD=!/[?&]noterrlod/.test(location.search);
/* ---------- 디테일 텍스처(512, 타일링) ---------- */
const DT=(()=>{const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N),d=im.data;
 const n4=vnz(4),n16=vnz(16),n32=vnz(32),n64=vnz(64),n128=vnz(128),s16=vnz(16),s64=vnz(64);
 const W=(f,x,y)=>f((x/2)%256,(y/2)%256);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4;
  // R: 풀 — 세로로 늘어난 잔무늬(풀잎 결) + 덩어리
  const bl=W(n128,x,(y*.25)%N),gr=.45*bl+.3*W(n64,x,y)+.25*W(n16,x,y);
  // G: 흙/모래 — 물결 + 자갈
  const rp=.5+.5*Math.sin((x+W(s16,x,y)*60)/N*2*Math.PI*18),sd=.55*rp+.3*W(n32,x,y)+.15*W(n128,x,y);
  // B: 높이(범프) — 여러 배율 합
  const h=.4*W(n128,x,y)+.3*W(n64,x,y)+.2*W(n32,x,y)+.1*W(n4,x,y);
  // A: 작은 돌/얼룩
  const pb=W(s64,x,y);
  d[k]=Math.max(0,Math.min(255,gr*255|0));d[k+1]=Math.max(0,Math.min(255,sd*255|0));d[k+2]=Math.max(0,Math.min(255,h*255|0));d[k+3]=Math.max(0,Math.min(255,pb*255|0))}
 g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=MAXA;t.premultiplyAlpha=false;t.name='terrainDetail';return t})();
window.TERR_DT=DT;
const BUMP=`vec3 tPerturb(vec3 sp,vec3 sn,vec2 dH,float fd){vec3 sx=normalize(dFdx(sp)),sy=normalize(dFdy(sp));vec3 r1=cross(sy,sn),r2=cross(sn,sx);float det=dot(sx,r1)*fd;return normalize(abs(det)*sn-sign(det)*(dH.x*r1+dH.y*r2));}\n`;
const prev=tMat.onBeforeCompile;
tMat.onBeforeCompile=(sh,r)=>{prev(sh,r);sh.uniforms.uDet={value:DT};sh.uniforms.uDetK={value:MOB?.7:1};
 sh.fragmentShader=sh.fragmentShader.replace('uniform sampler2D uMac;','uniform sampler2D uMac;\nuniform sampler2D uDet;uniform float uDetK;\n'+BUMP)
 .replace('#include <emissivemap_fragment>',`{
  float dd=length(vTWP-cameraPosition),dw=(1.-smoothstep(250.,1500.,dd))*uDetK;
  if(dw>.001){mat2 rr=mat2(.8,-.6,.6,.8);vec2 p=vTWP.xz;
   vec4 a=texture2D(uDet,p*(1./9.)),b=texture2D(uDet,rr*p*(1./41.)+.37);
   vec3 c=diffuseColor.rgb;float lum=dot(c,vec3(.3,.59,.11))+1e-4;
   float gW=clamp((c.g-max(c.r,c.b))/lum*3.,0.,1.),sW=clamp((c.r-c.b)/lum*2.5-.35,0.,1.)*(1.-gW);
   float grass=(a.r*.6+b.r*.4),sand=(a.g*.6+b.g*.4),spot=a.a;
   vec3 gT=mix(vec3(.80,.86,.70),vec3(1.12,1.10,.86),grass)*(.86+.28*b.r);
   vec3 sT=vec3(.88+.24*sand)*mix(vec3(1.),vec3(.93,.9,.86),smoothstep(.62,.8,spot));
   vec3 oT=vec3(.9+.2*(a.b*.5+b.b*.5));
   vec3 f=gT*gW+sT*sW+oT*(1.-gW-sW);
   diffuseColor.rgb=mix(c,c*f,dw);}
 }
 #include <emissivemap_fragment>`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float dd=length(vTWP-cameraPosition),bw=(1.-smoothstep(40.,350.,dd))*uDetK;
  if(bw>.001){mat2 rr=mat2(.8,-.6,.6,.8);vec2 p=vTWP.xz;float h=texture2D(uDet,p*(1./23.)).b*.35+texture2D(uDet,rr*p*(1./61.)+.37).b*.9;
   normal=tPerturb(-vViewPosition,normal,vec2(dFdx(h),dFdy(h))*bw*.6,faceDirection);}}`)};
const _ck=tMat.customProgramCacheKey;tMat.customProgramCacheKey=()=>(_ck?_ck.call(tMat):'')+'|terrDet';tMat.needsUpdate=true;

/* ---------- 거리 LOD ---------- */
if(!LOD){window.TERR_LOD={off:1};return}
const n=CS,IDX=[tIdx,mkIdx(2),mkIdx(4)];
function mkIdx(k){const a=[];for(let j=0;j<n;j+=k)for(let i=0;i<n;i+=k){const A=j*(n+1)+i,B=A+k,C2=A+k*(n+1),D=C2+k;a.push(A,C2,B,B,C2,D)}return new THREE.BufferAttribute(new Uint16Array(a),1)}
const TL={list:[],seen:new WeakSet(),lv:[0,0,0],d1:MOB?3500:4500,d2:MOB?7500:9500,skirt:40};window.TERR_LOD=TL;
function skirt(m){// 안쪽 경계 4변에 아래로 내린 띠
 const g=m.geometry,P=g.attributes.position.array,Nn=g.attributes.normal.array,Cc=g.attributes.color.array,U=g.attributes.uv.array,x0=m.position.x,z0=m.position.z,ci=Math.round((x0-X0)/CH),cj=Math.round((z0-Z0)/CH);
 const pos=[],nor=[],col=[],uv=[],ix=[];
 const edge=(ids)=>{const o=pos.length/3;for(const v of ids){for(const [dy] of [[0],[-TL.skirt]]){pos.push(P[v*3],P[v*3+1]+dy,P[v*3+2]);nor.push(Nn[v*3],Nn[v*3+1],Nn[v*3+2]);col.push(Cc[v*3],Cc[v*3+1],Cc[v*3+2]);uv.push(U[v*2],U[v*2+1])}}
  for(let i=0;i<ids.length-1;i++){const a=o+i*2,b=a+2;ix.push(a,a+1,b,b,a+1,b+1)}};
 const row=j=>[...Array(n+1)].map((_,i)=>j*(n+1)+i),colI=i=>[...Array(n+1)].map((_,j)=>j*(n+1)+i);
 if(cj>0)edge(row(0));if(cj<CNZ-1)edge(row(n));if(ci>0)edge(colI(0));if(ci<CNX-1)edge(colI(n));
 if(!ix.length)return;const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));sg.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));sg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));sg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));sg.setIndex(ix);
 const sm=new THREE.Mesh(sg,tMat);sm.matrixAutoUpdate=false;sm.receiveShadow=true;sm.name='terrSkirt';
 // 양면 대신 두 방향 삼각형을 모두 넣지 않고, 재질은 그대로(FrontSide) — 띠는 앞뒤 모두 보이도록 인덱스 복제
 const i2=sg.index.array.slice();const both=new Uint32Array(i2.length*2);both.set(i2);for(let i=0;i<i2.length;i+=3){both[i2.length+i]=i2[i];both[i2.length+i+1]=i2[i+2];both[i2.length+i+2]=i2[i+1]}sg.setIndex(new THREE.BufferAttribute(both,1));
 m.add(sm);m.userData.skirt=sm}
function collect(){for(const o of S.children)if(o.isMesh&&o.material===tMat&&o.geometry.index===tIdx&&!TL.seen.has(o)){TL.seen.add(o);skirt(o);o.userData.lv=0;TL.list.push(o)}}
const _v=new THREE.Vector3();let fr=0;
let lc=0;function tick(){fr++;const now=performance.now();if(now-lc>1000){lc=now;collect()}if(fr&3)return;const cp=C.position;TL.lv=[0,0,0];
 for(const m of TL.list){const x0=m.position.x,z0=m.position.z,dx=Math.max(x0-cp.x,0,cp.x-(x0+CH)),dz=Math.max(z0-cp.z,0,cp.z-(z0+CH)),d=Math.hypot(dx,dz,Math.max(0,cp.y-600)*.5);
  const want=d<TL.d1?0:d<TL.d2?1:2;let lv=m.userData.lv;
  // 경계 근처 깜빡임 방지(히스테리시스)
  if(want>lv&&d<(want==1?TL.d1:TL.d2)+250)TL.lv[lv]++;else{if(want!==lv){m.geometry.setIndex(IDX[want]);m.userData.lv=want}TL.lv[want]++}}}
TL.collect=collect;TL.fr=()=>fr;
(function loop(){try{tick()}catch(e){console.warn('terrLOD',e)}requestAnimationFrame(loop)})();
})();

/* ===== 나무 LOD (CC0: Poly Haven "Fir Tree 01" 침엽수 / "Tree Small 02" 활엽수) =====
 거리 단계
  ~150m      : 실제 GLB 모델(LOD0: 단순화한 줄기 + 잎 군집 카드), 인스턴싱, 셰이더 바람 흔들림
  150m~1.5km : 고해상 팔면체(반구) 임포스터 2048 — 12x12 시점, 3시점 보간, 구운 법선으로 조명, 나무 윤곽에 맞춘 팔각 카드
  1.5km~     : 저해상 임포스터 512 — 한 시점만, 법선 조회 없음
  단계 사이는 화면 디더링으로 교차 전환(같은 잡음값을 서로 보완해 구멍·겹침 없이).
 - 기존 나무 배치(buildTreeChunk 의 위치·회전·크기·색조)는 그대로 쓰고, 만든 InstancedMesh 를 임포스터로 바꿔 끼운다.
 - 자산 로드에 실패하면 기존 절차 나무가 그대로 남는다(대체 경로). ?oldtrees 로 끌 수 있음. */
(function(){
if(/[?&]oldtrees/.test(location.search))return;
const A=THREE.addons,MOB=matchMedia('(pointer:coarse)').matches;
const NEAR=MOB?110:150,FADE=12,FAR=1500,FARF=100,NEARMAX=MOB?260:900;
const SPN=['fir','broad'];
const T={ready:false,sp:{},near:{fir:[],broad:[]},list:[],grid:new Map(),stats:{conv:0,inst:0,near:0}};
window.TREES=T;
const ktx=getKTX2();
const gltf=new A.GLTFLoader().setKTX2Loader(ktx);
const ld=u=>new Promise((res,rej)=>ktx.load(u,res,undefined,rej));
// 디더 잡음(화면 고정) + 인스턴스 중심 거리
const DITH='float tDith(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n';
const WIND='vec3 tWind(vec3 c,float hh,float s){float sw=hh*hh*.015*s;return vec3(sin(uT*1.4+c.x*.07+c.z*.05)*sw,0.,cos(uT*1.15+c.z*.06+c.x*.03)*sw*.8);}\n';

/* ---------- 임포스터 재질 ---------- */
function impMat(I,tc,tn,tl){
 const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,metalness:0,alphaTest:.5,alphaToCoverage:true,side:THREE.DoubleSide});
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uT:TU,uC:{value:tc},uNm:{value:tn},uL:{value:tl},uN:{value:I.N},uCtr:{value:new THREE.Vector3(...I.ctr)},uRad:{value:I.rad},uNear:{value:NEAR},uFar:{value:FAR}});
  sh.vertexShader='uniform float uT,uN,uRad,uNear,uFar;uniform vec3 uCtr;varying vec2 vF0,vF1,vF2,vL0,vL1,vL2;varying vec3 vW;flat varying vec3 vAx,vAz;flat varying float vD;\n'+WIND+
  `vec3 oDec(vec2 g){vec2 p=g/(uN-1.)*2.-1.;vec3 d=vec3((p.x+p.y)*.5,0.,(p.x-p.y)*.5);d.y=max(1.-abs(d.x)-abs(d.z),0.);return normalize(d);}
  vec2 fLoc(vec3 rel,vec3 d){vec3 x=cross(vec3(0.,1.,0.),d);x=length(x)<1e-5?vec3(1.,0.,0.):normalize(x);vec3 y=cross(d,x);return vec2(dot(rel,x),dot(rel,y))/uRad;}
  `+sh.vertexShader.replace('#include <begin_vertex>',`
  mat4 IM=instanceMatrix;float s=length(IM[0].xyz);vec3 ax=IM[0].xyz/s,az=IM[2].xyz/s;vec3 Cw=IM[3].xyz+(ax*uCtr.x+vec3(0.,uCtr.y,0.)+az*uCtr.z)*s;
  vec3 V=normalize(cameraPosition-Cw);vD=length(cameraPosition-(IM[3].xyz+vec3(0.,.5*s,0.)));
  vec3 dO=vec3(dot(V,ax),max(V.y,0.),dot(V,az));dO=normalize(dO+vec3(0.,1e-4,0.));
  vec3 dd=dO/(abs(dO.x)+abs(dO.y)+abs(dO.z));vec2 g=clamp(vec2(dd.x+dd.z,dd.x-dd.z)*.5+.5,0.,1.)*(uN-1.);
  vec2 gf=min(floor(g),vec2(uN-2.)),f=g-gf;vec2 a,b,c;
  if(f.x+f.y<1.){a=gf;b=gf+vec2(1.,0.);c=gf+vec2(0.,1.);vW=vec3(1.-f.x-f.y,f.x,f.y);}else{a=gf+vec2(1.);b=gf+vec2(0.,1.);c=gf+vec2(1.,0.);vW=vec3(f.x+f.y-1.,1.-f.x,1.-f.y);}
  vec3 rg=cross(vec3(0.,1.,0.),V);rg=length(rg)<1e-4?ax:normalize(rg);vec3 up=cross(V,rg);
  vec3 Pw=Cw+(rg*position.x+up*position.y)*uRad*s;
  float hh=clamp((Pw.y-IM[3].y)/s,0.,1.);Pw+=tWind(IM[3].xyz,hh,s);
  vec3 rl=(Pw-Cw)/s;vec3 ro=vec3(dot(rl,ax),rl.y,dot(rl,az));
  vF0=a;vF1=b;vF2=c;vL0=fLoc(ro,oDec(a));vL1=fLoc(ro,oDec(b));vL2=fLoc(ro,oDec(c));vAx=ax;vAz=az;
  vec3 rel=Pw-IM[3].xyz;vec3 transformed=vec3(dot(rel,ax),rel.y,dot(rel,az))/s;`);
  sh.fragmentShader='uniform sampler2D uC,uNm,uL;uniform float uN,uNear,uFar;varying vec2 vF0,vF1,vF2,vL0,vL1,vL2;varying vec3 vW;flat varying vec3 vAx,vAz;flat varying float vD;\n'+DITH+
  `vec2 tUV(vec2 fr,vec2 l){l=clamp(l,-.985,.985);return (fr+vec2(l.x*.5+.5,.5-l.y*.5))/uN;}
  float tIn(vec2 l){return step(abs(l.x),1.)*step(abs(l.y),1.);}
  `+sh.fragmentShader.replace('#include <map_fragment>',`
  float dn=tDith(gl_FragCoord.xy);if(dn>smoothstep(uNear-${FADE}.,uNear+${FADE}.,vD))discard;
  bool lo=dn<smoothstep(uFar-${FARF}.,uFar+${FARF}.,vD);vec4 tc;vec3 tN;
  if(lo){vec2 fr=vW.x>=vW.y&&vW.x>=vW.z?vF0:(vW.y>=vW.z?vF1:vF2);vec2 l=vW.x>=vW.y&&vW.x>=vW.z?vL0:(vW.y>=vW.z?vL1:vL2);tc=texture2D(uL,tUV(fr,l));tc.a*=tIn(l);tN=vec3(0.,1.,0.);}
  else{vec4 c0=texture2D(uC,tUV(vF0,vL0)),c1=texture2D(uC,tUV(vF1,vL1)),c2=texture2D(uC,tUV(vF2,vL2));
   vec3 w=vW*vec3(c0.a*tIn(vL0),c1.a*tIn(vL1),c2.a*tIn(vL2));float ws=w.x+w.y+w.z;
   tc=vec4((c0.rgb*w.x+c1.rgb*w.y+c2.rgb*w.z)/max(ws,1e-4),ws/max(dot(vW,vec3(tIn(vL0),tIn(vL1),tIn(vL2))),1e-4));
   tN=(texture2D(uNm,tUV(vF0,vL0)).rgb*w.x+texture2D(uNm,tUV(vF1,vL1)).rgb*w.y+texture2D(uNm,tUV(vF2,vL2)).rgb*w.z)/max(ws,1e-4)*2.-1.;}
  diffuseColor*=tc;`).replace('#include <normal_fragment_maps>',`{vec3 nW=normalize(vAx*tN.x+vec3(0.,tN.y,0.)+vAz*tN.z);normal=normalize((viewMatrix*vec4(nW,0.)).xyz);}`)};
 m.customProgramCacheKey=()=>'tree-imp';return m}
// 나무 윤곽 팔각형(바깥 둘레 순) → 삼각형 부채
function octGeo(oct){const p=[0,0,0];for(const v of oct)p.push(v[0],v[1],0);const ix=[];for(let i=0;i<8;i++)ix.push(0,1+i,1+(i+1)%8);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Array(27).fill(0).map((_,i)=>i%3==2?1:0),3));g.setIndex(ix);return g}

/* ---------- 가까운 GLB 재질(바람 + 디더) ---------- */
function nearPatch(m,leafN){m.alphaToCoverage=!!leafN;if(leafN){m.alphaTest=.45;m.normalMap=null;m.side=THREE.DoubleSide}
 m.onBeforeCompile=sh=>{sh.uniforms.uT=TU;sh.uniforms.uNear={value:NEAR};if(leafN)sh.uniforms.uLN={value:leafN};
  sh.vertexShader='uniform float uT;flat varying float vD;varying vec3 vON;flat varying vec3 vAx,vAz;\n'+WIND+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {mat4 IM=instanceMatrix;float s=length(IM[0].xyz);vAx=IM[0].xyz/s;vAz=IM[2].xyz/s;vD=length(cameraPosition-(IM[3].xyz+vec3(0.,.5*s,0.)));vON=normal;
   vec3 w=tWind(IM[3].xyz,clamp(position.y,0.,1.),s)/s;transformed+=vec3(dot(w,vAx),0.,dot(w,vAz));}`);
  sh.fragmentShader='uniform float uNear;flat varying float vD;varying vec3 vON;flat varying vec3 vAx,vAz;'+(leafN?'uniform sampler2D uLN;':'')+'\n'+DITH+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
  if(tDith(gl_FragCoord.xy)<=smoothstep(uNear-${FADE}.,uNear+${FADE}.,vD))discard;`)
  +'';
  if(leafN)sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',`{vec3 n=texture2D(uLN,vMapUv).rgb*2.-1.;vec3 cn=normalize(vON);if(!gl_FrontFacing)n-=2.*dot(n,cn)*cn;
   vec3 nW=normalize(vAx*n.x+vec3(0.,n.y,0.)+vAz*n.z);normal=normalize((viewMatrix*vec4(nW,0.)).xyz);}`)};
 m.customProgramCacheKey=()=>'tree-near'+(leafN?'L':'W');m.needsUpdate=true;return m}

/* ---------- 자산 불러오기 ---------- */
async function loadSp(sp){const b='assets/trees/'+sp+'/';
 const [I,tc,tn,tl,g]=await Promise.all([fetch(b+'imp.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}),ld(b+'imp_col.ktx2'),ld(b+'imp_nrm.ktx2'),ld(b+'imp_lo.ktx2'),gltf.loadAsync(b+'lod0.glb')]);
 tn.colorSpace=THREE.NoColorSpace;for(const t of [tc,tn,tl]){t.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());t.needsUpdate=true}
 const mat=impMat(I,tc,tn,tl),geo=octGeo(I.oct),TINT=sp==='fir'?new THREE.Color(.78,.95,.74):new THREE.Color(.93,1,.9);mat.color.copy(TINT);// 원본 알베도가 갈색 기운이 있어 지형 색감에 맞게 살짝 보정
 // LOD0 → 재질별 InstancedMesh(가까운 나무 공용)
 const parts=[];g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(!o.isMesh)return;const leaf=o.material.name==='leaf_cards';const m=o.material.clone();
  const ln=leaf?o.material.normalMap:null;if(ln)ln.colorSpace=THREE.NoColorSpace;nearPatch(m,ln);if(leaf)m.color.copy(TINT);
  const im=new THREE.InstancedMesh(o.geometry,m,NEARMAX);im.count=0;im.frustumCulled=false;im.castShadow=!leaf&&!MOB;im.receiveShadow=false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  im.setColorAt(0,new THREE.Color(1,1,1));im.instanceColor.setUsage(THREE.DynamicDrawUsage);im.name='treeNear_'+sp;S.add(im);parts.push(im)});
 T.sp[sp]={I,mat,geo,parts};}

/* ---------- 기존 InstancedMesh → 임포스터 ---------- */
const _m=new THREE.Matrix4(),_p=new THREE.Vector3(),_q=new THREE.Quaternion(),_s=new THREE.Vector3(),_e=new THREE.Euler(),_one=new THREE.Vector3(1,1,1);
function convert(im){if(!T.ready||im.userData.tImp||!(im.geometry===TG.pine||im.geometry===TG.oak))return im;
 const sp=im.geometry===TG.pine?'fir':'broad',D=T.sp[sp],n=im.count,out=new THREE.InstancedMesh(D.geo,D.mat,n);
 for(let k=0;k<n;k++){im.getMatrixAt(k,_m);_m.decompose(_p,_q,_s);_e.setFromQuaternion(_q,'YXZ');
  const s=sp==='fir'?_s.y*1.02:_s.y*1.08;_q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP,_e.y);_m.compose(_p,_q,_s.set(s,s,s));out.setMatrixAt(k,_m);
  const c=im.instanceColor?[im.instanceColor.array[k*3],im.instanceColor.array[k*3+1],im.instanceColor.array[k*3+2]]:[1,1,1];out.instanceColor||out.setColorAt(0,new THREE.Color());out.instanceColor.array.set(c,k*3);
  const e={sp,x:_p.x,y:_p.y,z:_p.z,r:_e.y,s,c},key=Math.floor(_p.x/400)+','+Math.floor(_p.z/400);let cell=T.grid.get(key);if(!cell)T.grid.set(key,cell=[]);cell.push(e)}
 out.instanceMatrix.needsUpdate=true;out.instanceColor.needsUpdate=true;
 out.castShadow=false;out.frustumCulled=false;out.userData=Object.assign({},im.userData,{tImp:1});out.visible=im.visible;out.name='treeImp_'+sp;
 S.remove(im);im.dispose();S.add(out);T.stats.conv++;T.stats.inst+=n;_tvN=-1;return out}
function convertAll(){for(let i=0;i<TREEM.length;i++)TREEM[i]=convert(TREEM[i])}
// 이후 만들어지는 덩어리도 변환
const _bt=buildTreeChunk;
buildTreeChunk=function*(ci,cj){const n0=TREEM.length;yield*_bt(ci,cj);if(T.ready)for(let i=n0;i<TREEM.length;i++)TREEM[i]=convert(TREEM[i])};

/* ---------- 가까운 나무 목록 갱신 ---------- */
let lx=1e9,lz=1e9,lt=0;
function nearTick(){if(!T.ready)return;const cp=C.position,now=performance.now();
 if(Math.abs(cp.x-lx)+Math.abs(cp.z-lz)<4&&now-lt<600)return;lx=cp.x;lz=cp.z;lt=now;
 const r=NEAR+FADE+4,r2=r*r,cnt={fir:0,broad:0};
 for(let gx=Math.floor((cp.x-r)/400);gx<=Math.floor((cp.x+r)/400);gx++)for(let gz=Math.floor((cp.z-r)/400);gz<=Math.floor((cp.z+r)/400);gz++){const cell=T.grid.get(gx+','+gz);if(!cell)continue;
  for(const e of cell){const dx=e.x-cp.x,dy=e.y+e.s*.5-cp.y,dz=e.z-cp.z;if(dx*dx+dy*dy+dz*dz>r2)continue;const k=cnt[e.sp];if(k>=NEARMAX)continue;cnt[e.sp]++;
   _q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP,e.r);_m.compose(_p.set(e.x,e.y,e.z),_q,_s.set(e.s,e.s,e.s));
   for(const im of T.sp[e.sp].parts){im.setMatrixAt(k,_m);im.instanceColor.array.set(e.c,k*3)}}}
 for(const sp of SPN){const D=T.sp[sp];if(!D)continue;for(const im of D.parts){im.count=cnt[sp];im.visible=cnt[sp]>0;im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true}}
 T.stats.near=cnt.fir+cnt.broad}
T.force=()=>{lx=1e9;nearTick()};
(function loop(){try{nearTick()}catch(e){console.warn('trees',e)}requestAnimationFrame(loop)})();

Promise.all(SPN.map(loadSp)).then(()=>{T.ready=true;convertAll();console.log('[trees] LOD ready',T.stats)}).catch(e=>{console.warn('[trees] 자산 로드 실패 → 기존 절차 나무 유지',e)});
})();

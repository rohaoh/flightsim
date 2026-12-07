/* ===== 성능: 기체 정지 부품 병합 (화면 결과 동일, 그리기 호출만 감소) =====
 기체(P)는 움직이는 물체라 씬 자동 배칭(10-drawbatch) 대상이 아니라서, 메시 하나가 그리기 호출 하나(그림자 패스에서 또 하나)였다.
 build() 직후 "같은 부모 그룹 안에서 같은 재질 객체를 쓰는 정지한 불투명 메시"를 부모 기준 좌표로 구워 하나로 합친다.
 - 부모 그룹(조종면·기어·팬 등 움직이는 단위)은 그대로이므로 동작은 같다. 재질·텍스처·삼각형·그림자 설정 불변.
 - 합치지 않는 것: 조명 렌즈·글로우, 날개 휨 대상, 엔진 불꽃/블러, 그루터기, 투명(팬 블레이드 제외), 셰이더 재질, 자식이 있는 메시, userData 가 있는 메시, 조종석(CK.G).
 - 객실 시점(84-cabin)이 숨기는 창 부품(aWl 속성, 정점 63개의 가운데 막힌 원판)은 같은 숨김 규칙이 적용되도록 별도 묶음으로 만들고 aWl 을 채워 넣는다.
 ?noacmerge 로 끔. 진단: window.ACMERGE (stats) */
(function(){'use strict';
if(/[?&]noacmerge/.test(location.search))return;
if(typeof build!=='function'||!window.THREE)return;
const T=THREE,M4=new T.Matrix4(),N3=new T.Matrix3(),V=new T.Vector3();
const ST=window.ACMERGE={meshes:0,merged:0,calls:0,off:false};

// 84-cabin 의 exteriorWin 과 같은 판정: 가운데가 막힌 창 둘레 원판인가
function capDisc(g){const p=g.attributes.position;if(!p||p.count!==63)return false;for(let i=1;i<21;i++)if(Math.abs(p.getX(i)-p.getX(0))+Math.abs(p.getY(i)-p.getY(0))+Math.abs(p.getZ(i)-p.getZ(0))>1e-6)return false;return true}
const cabinHide=o=>!!o.geometry.attributes.aWl||capDisc(o.geometry);

function protSet(){const s=new Set();
 try{if(LTS)for(const k of['nav','bcn','stb','lnd','txi','tof'])(LTS[k]||[]).forEach(o=>s.add(o));if(LTS&&LTS.lm)for(const k in LTS.lm)LTS.lm[k].forEach(o=>s.add(o))}catch(e){}
 try{wingG.forEach(w=>(w.userData.rid||[]).forEach(r=>s.add(r.o)))}catch(e){}
 try{engO.forEach(e=>{s.add(e.flame);s.add(e.blur)})}catch(e){}
 try{Object.values(stump).forEach(o=>s.add(o))}catch(e){}
 return s}
const userDataOk=o=>{for(const k in o.userData)if(k!=='noBatch'&&k!=='m51')return false;return true};
function eligible(o,prot,fan){
 if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.visible||o.children.length||prot.has(o))return false;
 const m=o.material,g=o.geometry;if(!m||Array.isArray(m)||!g||!g.attributes.position||g.morphAttributes&&Object.keys(g.morphAttributes).length)return false;
 if(m.isMeshBasicMaterial||m.isShaderMaterial||m.isRawShaderMaterial||m.isPointsMaterial||m.isLineBasicMaterial)return false;
 if(m.transparent&&o.parent!==fan)return false;
 if(o.onBeforeRender!==T.Object3D.prototype.onBeforeRender||!userDataOk(o))return false;
 for(const k in g.attributes){const a=g.attributes[k];if(a.isInterleavedBufferAttribute||a.normalized||!(a.array instanceof Float32Array))return false}
 return true}

function mergeList(list,hide){
 let nv=0,ni=0;const idx=!!list[0].geometry.index;
 for(const o of list){const g=o.geometry;nv+=g.attributes.position.count;ni+=idx?g.index.count:0}
 const names=Object.keys(list[0].geometry.attributes);if(hide&&names.indexOf('aWl')<0)names.push('aWl');
 const out=new T.BufferGeometry(),arr={};
 for(const n of names){const src=list[0].geometry.attributes[n],sz=src?src.itemSize:1;arr[n]=new Float32Array(nv*sz)}
 const I=idx?(nv>65535?new Uint32Array(ni):new Uint16Array(ni)):null;let vo=0,io=0;
 for(const o of list){o.updateMatrix();M4.copy(o.matrix);N3.getNormalMatrix(M4);const flip=M4.determinant()<0,g=o.geometry,P=g.attributes.position,c=P.count;
  for(const n of names){const a=g.attributes[n],dst=arr[n];if(!a){continue} // aWl 보충분은 0
   const sz=a.itemSize,A=a.array;
   if(n==='position'){for(let i=0;i<c;i++){V.set(A[i*3],A[i*3+1],A[i*3+2]).applyMatrix4(M4);dst[(vo+i)*3]=V.x;dst[(vo+i)*3+1]=V.y;dst[(vo+i)*3+2]=V.z}}
   else if(n==='normal'){for(let i=0;i<c;i++){V.set(A[i*3],A[i*3+1],A[i*3+2]).applyMatrix3(N3).normalize();dst[(vo+i)*3]=V.x;dst[(vo+i)*3+1]=V.y;dst[(vo+i)*3+2]=V.z}}
   else dst.set(A,vo*sz)}
  if(idx){const X=g.index.array,k=g.index.count;for(let i=0;i<k;i+=3){const a=X[i]+vo,b=X[i+1]+vo,d=X[i+2]+vo;if(flip){I[io+i]=a;I[io+i+1]=d;I[io+i+2]=b}else{I[io+i]=a;I[io+i+1]=b;I[io+i+2]=d}}io+=k}
  else if(flip){/* 비인덱스 + 반전: 삼각형 정점 순서 교환 */const sz=3,p=arr.position,nm=arr.normal;for(let i=0;i+2<c;i+=3){for(const A of[p,nm,arr.uv]){if(!A)continue;const s=A===arr.uv?2:3,o1=(vo+i+1)*s,o2=(vo+i+2)*s;for(let q=0;q<s;q++){const t=A[o1+q];A[o1+q]=A[o2+q];A[o2+q]=t}}}}
  vo+=c}
 for(const n of names){const src=list[0].geometry.attributes[n];out.setAttribute(n,new T.BufferAttribute(arr[n],src?src.itemSize:1))}
 if(I)out.setIndex(new T.BufferAttribute(I,1));
 out.computeBoundingSphere();out.computeBoundingBox();return out}

function mergeNode(node,prot,fan){
 const buckets=new Map();
 for(const o of node.children){if(!eligible(o,prot,fan))continue;const g=o.geometry,hide=cabinHide(o);
  const key=[o.material.uuid,o.castShadow?1:0,o.receiveShadow?1:0,o.renderOrder,o.frustumCulled?1:0,o.layers.mask,g.index?1:0,Object.keys(g.attributes).sort().join(','),hide?1:0].join('|');
  let b=buckets.get(key);if(!b)buckets.set(key,b={list:[],hide});b.list.push(o)}
 for(const b of buckets.values()){ST.meshes+=b.list.length;if(b.list.length<2){ST.calls++;continue}
  const first=b.list[0],geo=mergeList(b.list,b.hide),m=new T.Mesh(geo,first.material);
  m.castShadow=first.castShadow;m.receiveShadow=first.receiveShadow;m.renderOrder=first.renderOrder;m.frustumCulled=first.frustumCulled;m.layers.mask=first.layers.mask;m.userData.m52=1;
  node.add(m);for(const o of b.list)node.remove(o);ST.merged+=b.list.length;ST.calls++}}


/* 날개: wingBend 가 메시마다 재질을 복제(휨 셰이더 주입)해서 같은 재질이 수십 개로 갈라져 있다 → 속성이 완전히 같은 것끼리 한 재질로 통합.
 날개 하위에만 적용(동적으로 바뀌는 재질 — 창·로고·브레이크 열 — 은 날개에 없음). */
function matSig(m){const t=x=>x&&x.uuid;
 return[m.type,m.color&&m.color.getHex(),m.emissive&&m.emissive.getHex(),m.emissiveIntensity,m.roughness,m.metalness,m.opacity,m.transparent,m.side,t(m.map),t(m.bumpMap),m.bumpScale,t(m.alphaMap),t(m.emissiveMap),t(m.envMap),m.envMapIntensity,m.polygonOffset,m.polygonOffsetFactor,m.polygonOffsetUnits,m.clearcoat,m.clearcoatRoughness,m.name,m.vertexColors,m.flatShading,m.depthWrite,m.depthTest,m.alphaTest,m.onBeforeCompile&&m.onBeforeCompile.toString(),m.customProgramCacheKey&&m.customProgramCacheKey()].join('|')}
function dedupeWingMats(){let n=0;
 try{for(const w of wingG){const canon=new Map();w.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material)||o.material.isShaderMaterial)return;
   const k=matSig(o.material),c=canon.get(k);if(!c)canon.set(k,o.material);else if(c!==o.material){o.material=c;n++}})}}catch(e){console.warn('[ACMERGE] wing mats',e)}
 return n}

/* 같은 부모 안에서 속성이 완전히 같은 재질을 하나로 통합(병합 전처리). 런타임에 개별로 바뀌는 재질은 제외. */
function protMats(){const s=new Set();
 try{(LTS.logoM||[]).forEach(m=>s.add(m))}catch(e){}
 try{s.add(gearG.userData.rot)}catch(e){}
 try{engO.forEach(e=>{s.add(e.fm);if(e.blur)s.add(e.blur.material);if(e.flame)(e.flame.material&&s.add(e.flame.material));e.flame&&e.flame.traverse&&e.flame.traverse(o=>{o.material&&s.add(o.material)})})}catch(e){}
 try{P.traverse(o=>{if(o.isMesh&&o.material&&(o.material.name==='win'||o.material.isMeshBasicMaterial||o.material.isShaderMaterial))s.add(o.material)})}catch(e){}
 return s}
function dedupeNode(node,prot,pm){let canon=null,n=0;
 for(const o of node.children){if(!eligible(o,prot,null))continue;const m=o.material;if(pm.has(m)||Object.prototype.hasOwnProperty.call(m,'onBeforeCompile'))continue;
  canon=canon||new Map();const k=matSig(m),c=canon.get(k);if(!c)canon.set(k,m);else if(c!==m){o.material=c;n++}}
 return n}

function run(){if(ST.off||typeof P==='undefined'||!P||P.userData.m52)return;P.userData.m52=1;
 ST.meshes=ST.merged=ST.calls=0;const prot=protSet(),skip=new Set();ST.wingMats=dedupeWingMats();
 try{if(typeof CK!=='undefined'&&CK&&CK.G)skip.add(CK.G)}catch(e){}
 const fans=new Set();try{engO.forEach(e=>fans.add(e.fan))}catch(e){}
 const nodes=[];P.traverse(o=>{nodes.push(o)});
 const inSkip=o=>{for(let q=o;q;q=q.parent)if(skip.has(q))return true;return false};
 const pm=protMats();ST.dedup=0;
 for(const n of nodes){if(inSkip(n))continue;try{ST.dedup+=dedupeNode(n,prot,pm);mergeNode(n,prot,fans.has(n)?n:null)}catch(e){console.warn('[ACMERGE]',e)}}
 if(window.ACMERGE_DEBUG)console.info('[ACMERGE] 메시',ST.meshes,'→ 병합 대상',ST.merged,'/ 결과 호출',ST.calls)}

const b0=build;
window.build=build=function(){const r=b0.apply(this,arguments);try{run()}catch(e){console.warn('[ACMERGE]',e)}return r};
try{run()}catch(e){console.warn('[ACMERGE] init',e)}
})();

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
const ST=window.ACMERGE={meshes:0,merged:0,calls:0,off:false,isSoft:o=>false};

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

/* ===== 조종석 소프트 병합 =====
 조종석(CK.G) 부품은 다른 모듈이 직접 잡고 움직일 수 있어서(요크·스위치 등) 영구 병합하지 않는다.
 합친 묶음의 원본은 씬에서 빼 두되 부모·참조는 그대로 두고, 렌더 직전마다 원본의 위치/회전/크기/가시성/재질이 바뀌었는지 검사한다.
 바뀌었으면 그 묶음만 같은 프레임에 즉시 원본으로 복원(이후 계속 개별 그리기) → 화면·동작 동일.
 remove/add/traverse 도 원본이 그대로 있는 것처럼 동작하게 후킹(10-drawbatch 와 같은 방식). */
const SB=new Set(),SMEM=new Map(),SPAR=new Map();ST.isSoft=o=>SMEM.has(o);ST.softCount=()=>SB.size;
const pRm=T.Object3D.prototype.remove,pAdd=T.Object3D.prototype.add,pTrv=T.Object3D.prototype.traverse;
function snapTo(o,a,i){const p=o.position,q=o.quaternion,s=o.scale;a[i]=p.x;a[i+1]=p.y;a[i+2]=p.z;a[i+3]=q.x;a[i+4]=q.y;a[i+5]=q.z;a[i+6]=q.w;a[i+7]=s.x;a[i+8]=s.y;a[i+9]=s.z;a[i+10]=o.visible?1:0}
function softUnbatch(b,why){if(b.dead)return;b.dead=1;SB.delete(b);ST.softUnbatched=(ST.softUnbatched||0)+1;if(window.ACMERGE_DEBUG)console.info('[ACMERGE] soft unbatch',b.list.length,why);
 try{pRm.call(b.node,b.mesh)}catch(e){}try{b.mesh.geometry.dispose()}catch(e){}
 const st=SPAR.get(b.node);
 for(const o of b.list){SMEM.delete(o);if(st)st.delete(o);if(b.node.children.indexOf(o)<0)b.node.children.push(o)}}
T.Object3D.prototype.remove=function(...objs){for(const o of objs){const b=o&&SMEM.get(o);if(b)softUnbatch(b,'remove')}return pRm.apply(this,objs)};
T.Object3D.prototype.add=function(...objs){for(const o of objs){const b=o&&SMEM.get(o);if(b)softUnbatch(b,'re-add')}return pAdd.apply(this,objs)};
T.Object3D.prototype.traverse=function(cb){pTrv.call(this,cb);const st=SPAR.get(this);if(st&&st.size)for(const o of[...st])cb(o)};
const attached=o=>{for(let q=o;q;q=q.parent)if(q===S)return true;return false};
function softCheck(){if(!SB.size)return;const a=new Float64Array(11);
 for(const b of[...SB]){if(b.dead)continue;
  if(!attached(b.node)){b.dead=1;SB.delete(b);for(const o of b.list)SMEM.delete(o);SPAR.delete(b.node);continue} // 지워진 기체의 묶음은 정리만
  for(let i=0;i<b.list.length;i++){const o=b.list[i];snapTo(o,a,0);const s=b.snaps,k=i*11;
   if(o.material!==b.mats[i]||o.parent!==b.node||a[0]!==s[k]||a[1]!==s[k+1]||a[2]!==s[k+2]||a[3]!==s[k+3]||a[4]!==s[k+4]||a[5]!==s[k+5]||a[6]!==s[k+6]||a[7]!==s[k+7]||a[8]!==s[k+8]||a[9]!==s[k+9]||a[10]!==s[k+10]){softUnbatch(b,'changed');break}}}}
const rr0=R.render;R.render=function(){try{softCheck()}catch(e){console.warn('[ACMERGE] check',e)}return rr0.apply(this,arguments)};
function ckProt(){const s=new Set(),seen=new Set(),walk=(v,d)=>{if(!v||d>3||seen.has(v))return;if(v.isObject3D){s.add(v);return}if(Array.isArray(v)){seen.add(v);v.forEach(x=>walk(x,d+1));return}if(typeof v==='object'&&!v.isMaterial&&!v.isTexture&&!(v instanceof HTMLElement)&&!v.isVector3){seen.add(v);for(const k in v)try{walk(v[k],d+1)}catch(e){}}};
 try{for(const k in CK)walk(CK[k],0)}catch(e){}return s}
function softMergeCockpit(){let g=null;try{g=CK&&CK.G}catch(e){}if(!g||g.userData.m52s)return 0;g.userData.m52s=1;
 const prot=protSet(),cp=ckProt();cp.forEach(o=>prot.add(o));let n=0;const nodes=[];g.traverse(o=>nodes.push(o));
 for(const node of nodes){const buckets=new Map();
  for(const o of node.children){if(!eligible(o,prot,null))continue;const gm=o.geometry;
   const key=[o.material.uuid,o.castShadow?1:0,o.receiveShadow?1:0,o.renderOrder,o.frustumCulled?1:0,o.layers.mask,gm.index?1:0,Object.keys(gm.attributes).sort().join(',')].join('|');
   let b=buckets.get(key);if(!b)buckets.set(key,b=[]);b.push(o)}
  for(const list of buckets.values()){if(list.length<2)continue;const first=list[0],geo=mergeList(list,false),m=new T.Mesh(geo,first.material);
   m.castShadow=first.castShadow;m.receiveShadow=first.receiveShadow;m.renderOrder=first.renderOrder;m.frustumCulled=first.frustumCulled;m.layers.mask=first.layers.mask;m.userData.m52=1;
   const snaps=new Float64Array(list.length*11);list.forEach((o,i)=>snapTo(o,snaps,i*11));
   const b={node,list,mesh:m,snaps,mats:list.map(o=>o.material),dead:0};
   pAdd.call(node,m);let st=SPAR.get(node);if(!st)SPAR.set(node,st=new Set());
   for(const o of list){const i=node.children.indexOf(o);if(i>=0)node.children.splice(i,1);SMEM.set(o,b);st.add(o)}
   SB.add(b);n+=list.length}}
 ST.softMerged=(ST.softMerged||0)+n;return n}

function run(){if(ST.off||typeof P==='undefined'||!P||P.userData.m52)return;P.userData.m52=1;
 ST.meshes=ST.merged=ST.calls=0;const prot=protSet(),skip=new Set();ST.wingMats=dedupeWingMats();
 try{if(typeof CK!=='undefined'&&CK&&CK.G)skip.add(CK.G)}catch(e){}
 const fans=new Set();try{engO.forEach(e=>fans.add(e.fan))}catch(e){}
 const nodes=[];P.traverse(o=>{nodes.push(o)});
 const inSkip=o=>{for(let q=o;q;q=q.parent)if(skip.has(q))return true;return false};
 const pm=protMats();ST.dedup=0;
 for(const n of nodes){if(inSkip(n))continue;try{ST.dedup+=dedupeNode(n,prot,pm);mergeNode(n,prot,fans.has(n)?n:null)}catch(e){console.warn('[ACMERGE]',e)}}
 try{softMergeCockpit()}catch(e){console.warn('[ACMERGE] cockpit',e)}
 if(window.ACMERGE_DEBUG)console.info('[ACMERGE] 메시',ST.meshes,'→ 병합 대상',ST.merged,'/ 결과 호출',ST.calls)}

const b0=build;
window.build=build=function(){const r=b0.apply(this,arguments);try{run()}catch(e){console.warn('[ACMERGE]',e)}return r};
try{run()}catch(e){console.warn('[ACMERGE] init',e)}
})();

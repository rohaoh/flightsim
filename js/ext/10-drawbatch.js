/* ===== 성능: 정적 메시 자동 배칭 (디테일·화질 유지, 드로우 콜만 감소) =====
 - 씬 최상위에 흩어진 "움직이지 않는" 불투명 메시를 같은 재질·같은 셀(400m)끼리 하나로 합친다.
 - 지오메트리/재질/텍스처는 그대로 → 화면 결과 동일.
 - 안전장치: 원본이 visible/material/geometry 변경, 이동, remove/add 되면 해당 배치를 즉시 해제(원래 메시 복원).
 - ?nobatch 쿼리나 localStorage sim_nobatch=1 로 끌 수 있음. */
(function(){'use strict';
if(!window.THREE||typeof S==='undefined')return;
let off=/[?&]nobatch\b/.test(location.search);try{off=off||localStorage.getItem('sim_nobatch')==='1'}catch(e){}
const CELL=400,MAXV=4000,MAXB=180000,STABLE=6000;
const PB=window.PERF_BATCH={batches:new Set(),mem:new WeakMap(),byParent:new Map(),seen:new WeakMap(),stat:{merged:0,batches:0,unbatched:0},off};
const ORB=THREE.Object3D.prototype.onBeforeRender;
const isStaticParent=p=>p===S||(p&&(p.type==='Group'||p.type==='Object3D')&&p.parent===S&&p.visible&&!p.userData.pbBatch);
function ok(o){const g=o.geometry,m=o.material;if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!isStaticParent(o.parent)||o.children.length||!o.visible||!o.frustumCulled)return false;
 if(!m||Array.isArray(m)||m.transparent||m.opacity<1||m.alphaTest>0||m.isShaderMaterial||m.isRawShaderMaterial)return false;
 if(!g||!g.isBufferGeometry||g.isInstancedBufferGeometry||!g.attributes.position||g.attributes.position.count>MAXV||g.attributes.tangent)return false;
 if(Object.keys(g.morphAttributes).length||o.morphTargetInfluences||o.renderOrder||o.onBeforeRender!==ORB||o.layers.mask!==1||o.userData.noBatch)return false;
 for(const k in g.attributes){const a=g.attributes[k];if(a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute)return false}
 if(g.index&&g.index.isInterleavedBufferAttribute)return false;return true}
const sn1=(o,a)=>{const p=o.position,q=o.quaternion,s=o.scale;a.push(p.x,p.y,p.z,q.x,q.y,q.z,q.w,s.x,s.y,s.z,o.visible?1:0)};
function snap(o){const a=[];sn1(o,a);if(o.parent&&o.parent!==S)sn1(o.parent,a);return a}
function same(o,a){const b=snap(o);if(b.length!==a.length)return false;for(let i=0;i<b.length;i++)if(b[i]!==a[i])return false;return true}
function akey(g){return Object.keys(g.attributes).sort().map(k=>{const a=g.attributes[k];return k+a.itemSize+(a.normalized?'n':'')+a.array.constructor.name}).join(',')}
/* --- 원본 속성 트랩: 바뀌면 배치 해제 --- */
const TRAP=['visible','material','geometry'];
function trap(o,b){for(const k of TRAP){let v=o[k];Object.defineProperty(o,k,{configurable:true,enumerable:true,get(){return v},set(n){if(n===v)return;v=n;unbatch(b,'set '+k)}})}}
function untrap(o){for(const k of TRAP){const v=o[k];delete o[k];o[k]=v}}
/* --- 병합 --- */
const M4=new THREE.Matrix4(),N3=new THREE.Matrix3(),VV=new THREE.Vector3();
function merge(list,vc){let nv=0,ni=0;for(const o of list){const g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
 const g0=list[0].geometry,out=new THREE.BufferGeometry(),A={};
 for(const k in g0.attributes){const a=g0.attributes[k];A[k]=new a.array.constructor(nv*a.itemSize)}
 const idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let vo=0,io=0;
 for(const o of list){const g=o.geometry,n=g.attributes.position.count;o.updateWorldMatrix(true,false);M4.copy(o.matrixWorld);N3.getNormalMatrix(M4);
  for(const k in A){const a=g.attributes[k],sz=a.itemSize,dst=A[k];
   if(k==='position'){for(let i=0;i<n;i++){VV.fromBufferAttribute(a,i).applyMatrix4(M4);dst[(vo+i)*3]=VV.x;dst[(vo+i)*3+1]=VV.y;dst[(vo+i)*3+2]=VV.z}}
   else if(k==='normal'){for(let i=0;i<n;i++){VV.fromBufferAttribute(a,i).applyMatrix3(N3).normalize();dst[(vo+i)*3]=VV.x;dst[(vo+i)*3+1]=VV.y;dst[(vo+i)*3+2]=VV.z}}
   else dst.set(a.array.subarray(0,n*sz),vo*sz)}
  if(g.index){const s=g.index.array;for(let i=0;i<s.length;i++)idx[io+i]=s[i]+vo;io+=s.length}else{for(let i=0;i<n;i++)idx[io+i]=vo+i;io+=n}
  vo+=n}
 for(const k in A){const a=g0.attributes[k];out.setAttribute(k,new THREE.BufferAttribute(A[k],a.itemSize,a.normalized))}
 if(vc){const ca=new Float32Array(nv*3);let o2=0;for(const o of list){const n=o.geometry.attributes.position.count,c=o.material.color;for(let i=0;i<n;i++){ca[(o2+i)*3]=c.r;ca[(o2+i)*3+1]=c.g;ca[(o2+i)*3+2]=c.b}o2+=n}out.setAttribute('color',new THREE.BufferAttribute(ca,3))}
 out.setIndex(new THREE.BufferAttribute(idx,1));out.computeBoundingSphere();out.computeBoundingBox();return out}
const rmS=o=>pRm.call(S,o);
/* 색만 다른 재질(건물마다 색이 달라 같은 재질이 거의 없음) → 색을 정점 색으로 구워 한 재질로 합침. 정점 색은 재질 색과 같은 식으로 곱해져 화면 동일.
 재질 값(색·발광·거칠기 등)이 나중에 바뀌면 watch() 가 배치를 해제한다. ?novcbatch 로 끔. */
const VCM=new Map(),VCOFF=/[?&]novcbatch/.test(location.search);
const msnap=m=>[m.color.r,m.color.g,m.color.b,m.emissive?m.emissive.getHex():0,m.emissiveIntensity,m.roughness,m.metalness,m.opacity,m.envMapIntensity];
function vcMat(m){const k=mkey(m);let c=VCM.get(k);if(!c){c=m.clone();c.color.setRGB(1,1,1);c.vertexColors=true;c.needsUpdate=true;VCM.set(k,c)}return c}
function vcOk(o){const m=o.material,g=o.geometry;return !VCOFF&&m.color&&!m.vertexColors&&!g.attributes.color&&!m.isMeshBasicMaterial&&!Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')&&!inCity(m)&&!m.userData.noBatch&&!o.userData.noVC}
function makeBatch(list,vc){const o0=list[0],geo=merge(list,vc),m=new THREE.Mesh(geo,vc?vcMat(o0.material):o0.material);
 m.castShadow=o0.castShadow;m.receiveShadow=o0.receiveShadow;m.matrixAutoUpdate=false;m.updateMatrix();m.userData.pbBatch=1;m.name='PB';
 const b={mesh:m,list,snaps:list.map(snap),dead:0,vc:vc?list.map(o=>msnap(o.material)):null};
 S.add(m);
 for(const o of list){const P0=o.parent,i=P0.children.indexOf(o);if(i>=0)P0.children.splice(i,1); /* parent 는 유지 (참조 코드 호환) */ PB.mem.set(o,b);let st=PB.byParent.get(P0);if(!st)PB.byParent.set(P0,st=new Set());st.add(o);trap(o,b)}
 /* 원본 GPU 버퍼 해제(OOM 완화) — 데이터는 남아 있어 해제 시 자동 재업로드 */const gs=new Set(list.map(o=>o.geometry));gs.forEach(g=>{try{g.dispose()}catch(e){}});
 PB.batches.add(b);PB.stat.merged+=list.length;PB.stat.batches++;return b}
/* --- 같은 종류(같은 모양·같은 재질, 색만 다른 것 포함) 반복 구조물 → InstancedMesh --- */
const ICELL=2000,IMIN=6,GK=new WeakMap(),MK=new WeakMap();
function gkey(g){let k=GK.get(g);if(k)return k;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,h=a=>{if(!a)return 0;const p=a.array;let x=0;const st=Math.max(1,(p.length/64)|0);for(let i=0;i<p.length;i+=st)x=(Math.imul(x,31)+Math.round(p[i]*1000))|0;return x};
 k=akey(g)+'|'+g.attributes.position.count+'|'+(g.index?g.index.count:0)+'|'+[b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z].map(v=>v.toFixed(3))+'|'+h(g.attributes.position)+'|'+h(g.attributes.uv)+'|'+h(g.index);GK.set(g,k);return k}
function mkey(m){let k=MK.get(m);if(k)return k;try{const j=m.toJSON();delete j.uuid;delete j.name;delete j.color;delete j.metadata;delete j.textures;delete j.images;k=m.type+JSON.stringify(j)}catch(e){k='x'+m.uuid}MK.set(m,k);return k}
const inCity=m=>typeof cityM!=='undefined'&&cityM.indexOf(m)>=0;
function makeInst(list,cm){const o0=list[0],geo=o0.geometry.clone(),mat=cm?o0.material.clone():o0.material;if(cm)mat.color.setRGB(1,1,1);
 const im=new THREE.InstancedMesh(geo,mat,list.length);
 list.forEach((o,i)=>{o.updateWorldMatrix(true,false);im.setMatrixAt(i,o.matrixWorld);if(cm)im.setColorAt(i,o.material.color)});
 im.castShadow=o0.castShadow;im.receiveShadow=o0.receiveShadow;im.matrixAutoUpdate=false;im.computeBoundingSphere();im.userData.pbBatch=1;im.name='PBI';
 const b={mesh:im,list,snaps:list.map(snap),dead:0,inst:1,cm,src:o0.material};S.add(im);
 for(const o of list){const P0=o.parent,i=P0.children.indexOf(o);if(i>=0)P0.children.splice(i,1);PB.mem.set(o,b);let st=PB.byParent.get(P0);if(!st)PB.byParent.set(P0,st=new Set());st.add(o);trap(o,b)}
 const gs=new Set(list.map(o=>o.geometry));gs.forEach(g=>{try{g.dispose()}catch(e){}});
 PB.batches.add(b);PB.stat.merged+=list.length;PB.stat.batches++;PB.stat.inst=(PB.stat.inst||0)+1;PB.stat.instObj=(PB.stat.instObj||0)+list.length;return b}
// 색만 다른 재질: 원본 재질의 다른 값(야간 발광 등)을 따라가게
function syncInst(b){const m=b.mesh.material,s=b.src;if(m.emissive&&s.emissive)m.emissive.copy(s.emissive);for(const k of['emissiveIntensity','envMapIntensity','roughness','metalness','opacity'])if(k in s)m[k]=s[k];
 const ic=b.mesh.instanceColor;let d=0;b.list.forEach((o,i)=>{const c=o.material.color;if(ic.array[i*3]!==c.r||ic.array[i*3+1]!==c.g||ic.array[i*3+2]!==c.b){ic.array[i*3]=c.r;ic.array[i*3+1]=c.g;ic.array[i*3+2]=c.b;d=1}});if(d)ic.needsUpdate=true}
function unbatch(b,why){if(b.dead)return;b.dead=1;PB.batches.delete(b);rmS(b.mesh);b.mesh.geometry.dispose();
 for(const o of b.list){PB.mem.delete(o);untrap(o);const P0=o.parent;if(P0){const st=PB.byParent.get(P0);if(st)st.delete(o);if(P0.children.indexOf(o)<0)P0.children.push(o)}PB.seen.delete(o)}
 PB.stat.unbatched+=b.list.length;PB.stat.batches--;PB.stat.merged-=b.list.length;if(PB.debug)console.info('[PERF] unbatch',b.list.length,why)}
/* --- 원본을 건드리는 API 훅 --- */
const pRm=THREE.Object3D.prototype.remove;THREE.Object3D.prototype.remove=function(...objs){for(const o of objs){const b=o&&PB.mem.get(o);if(b)unbatch(b,'remove')}return pRm.apply(this,objs)};
const pAdd=THREE.Object3D.prototype.add;THREE.Object3D.prototype.add=function(...objs){for(const o of objs){const b=o&&PB.mem.get(o);if(b)unbatch(b,'re-add')}return pAdd.apply(this,objs)};
const pTr=THREE.Object3D.prototype.traverse;THREE.Object3D.prototype.traverse=function(cb){pTr.call(this,cb);const st=PB.byParent.get(this);if(st&&st.size)for(const o of[...st])cb(o)};
/* --- 주기 작업: 안정 객체 수집 → 배치, 배치 원본 이동 감시 --- */
const WP=new THREE.Vector3();const cellBig=o=>{o.getWorldPosition(WP);return 'B'+Math.floor(WP.x/(CELL*4))+','+Math.floor(WP.z/(CELL*4))};const cellOf=o=>{o.getWorldPosition(WP);return Math.floor(WP.x/CELL)+','+Math.floor(WP.z/CELL)};
function scan(){if(PB.off)return;const now=performance.now(),G=new Map(),GI=new Map();
 const cand=[];for(const c of S.children){if(c.isMesh)cand.push(c);else if((c.type==='Group'||c.type==='Object3D')&&c.visible)for(const d of c.children)if(d.isMesh)cand.push(d)}
 for(const o of cand){if(!ok(o))continue;const s=PB.seen.get(o);if(!s){PB.seen.set(o,{t:now,s:snap(o),m:o.material,g:o.geometry});continue}
  if(!same(o,s.s)||s.m!==o.material||s.g!==o.geometry){PB.seen.set(o,{t:now,s:snap(o),m:o.material,g:o.geometry});continue}
  if(now-s.t<STABLE)continue;
  if(!PB.noInst){const ik=gkey(o.geometry)+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+'|'+(()=>{o.getWorldPosition(WP);return Math.floor(WP.x/ICELL)+','+Math.floor(WP.z/ICELL)})();let L=GI.get(ik);if(!L)GI.set(ik,L=[]);L.push(o)}
  const k=o.material.uuid+'|'+akey(o.geometry)+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+(o.geometry.index?'i':'n')+'|'+cellOf(o);
  let L=G.get(k);if(!L)G.set(k,L=[]);L.push(o)}
 // 같은 모양 그룹 → 재질 같음(원본 재질 공유) / 색만 다름(인스턴스 색) 으로 나눠 인스턴싱
 let made=0;const used=new Set();
 for(const L of GI.values()){if(L.length<IMIN)continue;const byM=new Map();for(const o of L){const m=o.material;const key=byM.has('u'+m.uuid)?'u'+m.uuid:null;if(key){byM.get(key).push(o);continue}byM.set('u'+m.uuid,[o])}
  const rest=[];for(const[k,A]of byM){if(A.length>=IMIN){makeInst(A,false);made++;A.forEach(o=>used.add(o))}else rest.push(...A)}
  const byC=new Map();for(const o of rest){if(inCity(o.material)||!o.material.color)continue;const k=mkey(o.material);let A=byC.get(k);if(!A)byC.set(k,A=[]);A.push(o)}
  for(const A of byC.values())if(A.length>=IMIN){makeInst(A,true);made++;A.forEach(o=>used.add(o))}}
 for(const[k,L]of G){const F=L.filter(o=>!used.has(o));if(F.length!==L.length)G.set(k,F)}
 for(const L of G.values()){if(L.length<3)continue;let cur=[],nv=0;for(const o of L){const n=o.geometry.attributes.position.count;if(nv+n>MAXB&&cur.length){if(cur.length>=3){makeBatch(cur);made++}cur=[];nv=0}cur.push(o);nv+=n}if(cur.length>=3){makeBatch(cur);made++}}
 // 남은 것(같은 재질이 셀당 3개 미만) → 재질 값이 같고 색만 다른 것끼리 정점 색으로 합침
 if(!VCOFF){const V=new Map();for(const L of G.values())for(const o of L){if(used.has(o)||PB.mem.has(o)||!vcOk(o))continue;const k=mkey(o.material)+'|'+akey(o.geometry)+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+(o.geometry.index?'i':'n')+'|'+(o.geometry.attributes.position.count<=100?cellBig(o):cellOf(o));let A=V.get(k);if(!A)V.set(k,A=[]);A.push(o)}
  for(const L of V.values()){if(L.length<3)continue;let cur=[],nv=0;for(const o of L){const n=o.geometry.attributes.position.count;if(nv+n>MAXB&&cur.length){if(cur.length>=3){makeBatch(cur,true);made++}cur=[];nv=0}cur.push(o);nv+=n}if(cur.length>=3){makeBatch(cur,true);made++}}}
 if(made&&PB.debug)console.info('[PERF] batches +'+made,PB.stat)}
function watch(){for(const b of[...PB.batches]){if(b.cm&&!b.dead)syncInst(b);if(b.vc&&!b.dead){let ch=false;for(let i=0;i<b.list.length&&!ch;i++){const a=msnap(b.list[i].material),z=b.vc[i];for(let j=0;j<a.length;j++)if(a[j]!==z[j]){ch=true;break}}if(ch){for(const o of b.list)o.userData.noVC=1;unbatch(b,'material');continue}}for(let i=0;i<b.list.length;i++)if(!same(b.list[i],b.snaps[i])){unbatch(b,'moved');break}}}
setInterval(()=>{try{if(typeof inMenu!=='undefined'&&inMenu&&!PB.menuOk)return;scan()}catch(e){console.warn('[PERF] scan',e)}},3000);
setInterval(()=>{try{watch()}catch(e){}},1000);
PB.unbatch=unbatch;PB.setOff=v=>{PB.off=!!v;try{localStorage.setItem('sim_nobatch',v?'1':'')}catch(e){}if(v)for(const b of[...PB.batches])unbatch(b,'off')};
/* --- 메모리: 화면에 다시 안 쓰이는 캔버스 텍스처 해제 보조 (GL 컨텍스트 손실 대비 X, 누수 감시만) --- */
PB.mem2=()=>({geo:R.info.memory.geometries,tex:R.info.memory.textures,calls:R.info.render.calls,heapMB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,...PB.stat});
console.info('[PERF] static batcher '+(PB.off?'OFF':'ON'));
})();

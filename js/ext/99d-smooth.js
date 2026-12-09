/* ===== 부하 줄이기 (보이는 결과는 그대로) =====
 1) 캔버스 크기 가드: iOS 는 주소창·툴바가 움직일 때마다 resize 를 자주 보낸다. 그때마다 같은 크기로 canvas.width 를 다시 넣으면
    WebGL 버퍼가 재할당되며 한 프레임이 비어 깜빡인다 → 값이 같으면 건너뜀(크기가 실제로 바뀌면 그대로 적용).
 2) 바다 반사: 화면(안개 끝 거리 안)에 바다가 한 칸도 안 보이면 장면 전체를 한 번 더 그리는 반사 렌더를 건너뜀.
    다시 보이는 첫 프레임부터 바로 반사를 그림. 바다 수심 지도에서 물 칸을 1km 격자로 미리 묶어 두고 카메라 시야로 검사.
 3) 반사 렌더 중에는 조종석 내부(CK.G)를 숨김: 동체 안쪽이라 반사 화면에 나올 수 없는데 800여 개 그리기 호출을 차지함. */
(function(){
/* ---- 1) 캔버스 width/height 같은 값 재설정 건너뛰기 ---- */
function guard(cv){if(!cv||cv.__szg)return;cv.__szg=1;const pr=HTMLCanvasElement.prototype;
 for(const k of['width','height']){const d=Object.getOwnPropertyDescriptor(pr,k);if(!d||!d.set)continue;
  Object.defineProperty(cv,k,{configurable:true,enumerable:true,get(){return d.get.call(this)},set(v){const n=Math.max(0,Math.floor(+v||0));if(d.get.call(this)===n)return;d.set.call(this,n)}})}}
try{guard(R.domElement)}catch(e){}
// 3D 렌더러 픽셀 비율도 같은 값이면 setSize 연쇄 호출 안 함
try{const sp=R.setPixelRatio.bind(R);R.setPixelRatio=function(v){if(v===R.getPixelRatio())return;sp(v)}}catch(e){}
/* ---- 1b) 자동 해상도: 프레임이 50 아래로 떨어진 동안만 픽셀 비율을 단계적으로 낮추고, 여유가 생기면 다시 올림 ----
 - 기준값(그래픽 설정이 정한 비율)의 100% → 88% → 77% → 66%(최소 1배). 1.5초 평균 20ms 넘으면 한 단계↓, 4초 평균 14ms 미만이면 한 단계↑.
 - 바꾸는 순간은 장면을 그리기 직전이라 빈 프레임 없음. ?nodynres 로 끔. 상태는 window.DYNRES */
(function(){if(!/[?&]dynres/.test(location.search))return;// 기본 꺼짐(그래픽 유지). ?dynres 로만 켬
 const DR=window.DYNRES={base:R.getPixelRatio(),lv:0,K:[1,.88,.77,.66],ema:16.7,t:0,want:0,cool:0,on:true};
 const sp=R.setPixelRatio;let mine=false;
 R.setPixelRatio=function(v){if(!mine){DR.base=v;v=Math.max(1,v*DR.K[DR.lv])}sp.call(R,v)};
 const apply=()=>{mine=true;try{R.setPixelRatio(Math.max(Math.min(1,DR.base),DR.base*DR.K[DR.lv]))}finally{mine=false}};
 let last=performance.now(),slow=0,fast=0;
 (function loop(now){const dt=now-last;last=now;
  if(DR.on&&!document.hidden&&dt>0&&dt<250&&now>DR.cool){DR.ema+=(dt-DR.ema)*.08;
   if(DR.ema>20){slow+=dt;fast=0}else if(DR.ema<14){fast+=dt;slow=0}else{slow=Math.max(0,slow-dt);fast=Math.max(0,fast-dt)}
   if(slow>1500&&DR.lv<DR.K.length-1&&DR.base*DR.K[DR.lv]>1.01){DR.want=1;slow=0}
   else if(fast>4000&&DR.lv>0){DR.want=-1;fast=0}}
  requestAnimationFrame(loop)})(last);
 // 장면 그리기 직전에만 실제 변경
 if(typeof ckRender==='function'){const _ck=ckRender;ckRender=function(){if(DR.want){DR.lv=Math.max(0,Math.min(DR.K.length-1,DR.lv+DR.want));DR.want=0;apply();DR.cool=performance.now()+1200;DR.ema=16.7}return _ck.apply(this,arguments)}}
})();

/* ---- 2·3) 바다 반사 ---- */
let oc=null,base=null,cells=null,tries=0;const FR=new THREE.Frustum(),M4=new THREE.Matrix4(),SP=new THREE.Sphere(),CS=1000;
function build(){if(!window.WATER||!WATER.mat||!WATER.depthAt)return false;S.traverse(o=>{if(!oc&&o.material===WATER.mat)oc=o});if(!oc)return false;
 const U=WATER.mat.uniforms,b=U.bx&&U.bx.value;if(!b)return false;const x0=b.x,z0=b.y,W=b.z,H=b.w,M=16000;
 // 수심 텍스처 해상도로 물 칸 찾기(상자 밖은 전부 바다)
 const gx=Math.ceil((W+2*M)/CS),gz=Math.ceil((H+2*M)/CS),g=new Uint8Array(gx*gz),st=Math.min(W,H)/700;
 for(let j=0;j<gz;j++)for(let i=0;i<gx;i++){const ax=x0-M+i*CS,az=z0-M+j*CS;if(ax<x0||az<z0||ax+CS>x0+W||az+CS>z0+H){g[j*gx+i]=1;continue}
  let w=0;for(let z=az+st/2;z<az+CS&&!w;z+=st)for(let x=ax+st/2;x<ax+CS;x+=st)if(WATER.depthAt(x,z)>0){w=1;break}g[j*gx+i]=w}
 // 한 칸 넓혀(해안 거품·선형 보간 여유) 중심점 목록으로
 const L=[];for(let j=0;j<gz;j++)for(let i=0;i<gx;i++){let w=0;for(let dj=-1;dj<=1&&!w;dj++)for(let di=-1;di<=1;di++){const a=i+di,c=j+dj;if(a>=0&&c>=0&&a<gx&&c<gz&&g[c*gx+a]){w=1;break}}
  if(w)L.push(x0-M+(i+.5)*CS,z0-M+(j+.5)*CS)}
 cells=new Float32Array(L);
 base=oc.onBeforeRender;let last=-1;
 oc.onBeforeRender=function(r,scene,cam,geo,mat,grp){
  if(cam!==C||!WATER.refl)return base.call(this,r,scene,cam,geo,mat,grp);
  if(!seen(cam)){if(WATER.U)WATER.U.useR.value=0;return}
  const g=typeof CK!=='undefined'&&CK&&CK.G,v=g&&g.visible;if(v)g.visible=false;
  const hid=tiny(r,cam);window.__inRefl=1;
  try{return base.call(this,r,scene,cam,geo,mat,grp)}finally{window.__inRefl=0;if(v)g.visible=true;for(let i=0;i<hid.length;i++)hid[i].visible=true}};
 return true}
/* 반사 화면(절반 해상도)에서 지름이 1픽셀도 안 되는 작은 물체는 반사 렌더에서만 잠깐 숨김.
   거울에 비친 위치까지 거리 = 카메라와 물체를 수면 기준으로 뒤집은 점 사이 거리. 자식이 있는 물체·인스턴스·물 자체는 제외. */
let LST=[],lf=0;const HID=[],WP=new THREE.Vector3(),SZ=new THREE.Vector2();
function list(){LST=[];S.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.children.length||o===oc||!o.geometry)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere&&g.boundingSphere.radius<60)LST.push(o)})}
let LG=null,NL=null;function* walk(root){const st=[root];while(st.length){const o=st.pop();yield o;const c=o.children;for(let i=0;i<c.length;i++)st.push(c[i])}}
// 목록 갱신은 한 번에 다 하지 않고 프레임마다 1500개씩 나눠서(멈칫 방지)
function listStep(){if(!LG){LG=walk(S);NL=[]}for(let k=0;k<1500;k++){const r=LG.next();if(r.done){LST=NL;LG=null;return}const o=r.value;if(!o.isMesh||o.isInstancedMesh||o.children.length||o===oc||!o.geometry)continue;const g=o.geometry;if(!g.attributes||!g.attributes.position)continue;if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere&&g.boundingSphere.radius<60)NL.push(o)}}
function tiny(r,cam){const PB_=window.PERF_BATCH;HID.length=0;if(!LST.length)list();else if(LG||++lf%180===0)listStep();
 r.getDrawingBufferSize(SZ);const MOBQ=matchMedia('(pointer:coarse)').matches,h=SZ.y*(MOBQ?.33:.5),foc=h/(2*Math.tan((cam.fov||60)*Math.PI/360)),cx=cam.matrixWorld.elements[12],cy=cam.matrixWorld.elements[13],cz=cam.matrixWorld.elements[14];
 const TH=window.WATER&&WATER.fast?2.5:1; // 고속 비행 중에는 반사에서 2.5픽셀 미만 물체까지 생략(평소 1픽셀)
 for(let i=0;i<LST.length;i++){const o=LST[i];if(!o.visible)continue;const bs=o.geometry.boundingSphere;if(!bs)continue;const e=o.matrixWorld.elements;
  const sc=Math.sqrt(Math.max(e[0]*e[0]+e[1]*e[1]+e[2]*e[2],e[4]*e[4]+e[5]*e[5]+e[6]*e[6],e[8]*e[8]+e[9]*e[9]+e[10]*e[10]));
  WP.copy(bs.center).applyMatrix4(o.matrixWorld);const dx=WP.x-cx,dy=WP.y+cy,dz=WP.z-cz,d=Math.sqrt(dx*dx+dy*dy+dz*dz);
  if(d>1&&bs.radius*sc*2*foc/d<TH){if(PB_&&PB_.mem.get(o))continue;/* 정적 배칭에 합쳐진 원본은 visible 을 건드리면 배치가 매 프레임 풀린다 */o.visible=false;HID.push(o)}}
 // 인스턴스 묶음(건물·나무): 보이는 칸 중 가장 가까운 칸에서도 가장 큰 인스턴스가 1픽셀 미만이면 반사에서만 숨김
 const IL=window.PERF_INST&&PERF_INST.list;if(IL)for(const it of IL){const o=it.o;if(!o.visible||!o.count||!it.rmax)continue;let dm=1e12;
  for(let i=0;i<it.cl.length;i++){if(!it.vis[i])continue;const b=it.cl[i].b,dx=Math.max(b.min.x-cx,0,cx-b.max.x),dy=Math.max(b.min.y+cy,0,-cy-b.max.y),dz=Math.max(b.min.z-cz,0,cz-b.max.z),d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d<dm)dm=d}
  if(dm>1&&it.rmax*2*foc/dm<TH){o.visible=false;HID.push(o)}}
 return HID}
// 카메라 시야 + 안개 끝 거리 안에 물 칸이 하나라도 있는지
function seen(cam){if(!cells)return true;cam.updateMatrixWorld();M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);FR.setFromProjectionMatrix(M4);
 const p=cam.getWorldPosition(SP.center.clone()),far=(S.fog&&S.fog.far?S.fog.far:cam.far)+CS,f2=far*far,r=CS*.75;SP.radius=r;
 for(let k=0;k<cells.length;k+=2){const dx=cells[k]-p.x,dz=cells[k+1]-p.z;if(dx*dx+dz*dz>f2)continue;SP.center.set(cells[k],0,cells[k+1]);if(FR.intersectsSphere(SP))return true}
 return false}
const t=setInterval(()=>{try{if(build()||++tries>120)clearInterval(t)}catch(e){console.warn('[perf]',e);clearInterval(t)}},500);
window.PERF={seen:()=>oc?seen(C):null,cells:()=>cells?cells.length/2:0};
})();

/* ===== 4) 고정 물체 합치기: 건물·공항 구조물처럼 움직이지 않는 작은 상자들을 재질별로 한 덩어리로 =====
 - 맨 위 그룹(장면 바로 아래) 중 일반 메시가 8개 이상인 것만. 비행기·조종석·객실·바다는 제외.
 - 3초 동안 위치/표시가 그대로인 메시만 합침. 원본은 그대로 두고 레이어만 꺼서(31) 안 그림.
 - 이후 원본의 위치·표시·재질이 바뀌면 그 그룹은 즉시 원래대로 되돌림(보이는 결과 동일 유지). */
(function(){
const MG=window.PERF_MERGE={groups:new Map(),on:!/[?&]nomerge/.test(location.search),saved:0};
const T=new THREE.Matrix4(),IV=new THREE.Matrix4(),NORAY0=function(){};
function skipTop(t){try{if(t===P||t.isCamera||t.isLight)return true;if(typeof CK!=='undefined'&&CK&&t===CK.G)return true;if(window.CABV&&CABV.G===t)return true;if(window.WATER&&t.material===WATER.mat)return true}catch(e){}return false}
function eligible(o){return o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!o.morphTargetInfluences&&!Array.isArray(o.material)&&o.material&&o.geometry&&!o.children.length&&o.geometry.attributes.position&&o.onBeforeRender===THREE.Object3D.prototype.onBeforeRender&&!o.userData.noMerge&&!BAD.has(o)}
function vis(o){let q=o;while(q){if(!q.visible)return false;q=q.parent}return true}
function mh(m){if(m.isShaderMaterial||m.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile)return'id'+m.id;const h=c=>c&&c.getHexString?c.getHexString():'';const u=t=>t?t.uuid:'';
 return[m.type,h(m.color),h(m.emissive),m.emissiveIntensity,m.roughness,m.metalness,u(m.map),u(m.emissiveMap),u(m.normalMap),u(m.roughnessMap),u(m.aoMap),u(m.envMap),u(m.alphaMap),m.transparent,m.opacity,m.side,m.vertexColors,m.flatShading,m.envMapIntensity,m.depthWrite,m.depthTest,m.alphaTest,m.fog,m.toneMapped,m.polygonOffset,m.polygonOffsetFactor,m.wireframe,m.blending,m.visible,m.clearcoat,m.transmission,m.sheen,m.iridescence,m.lightMapIntensity].join(',')}
function sig(o){const e=o.matrixWorld.elements;return e[0].toFixed(4)+e[5].toFixed(4)+e[10].toFixed(4)+e[12].toFixed(2)+e[13].toFixed(2)+e[14].toFixed(2)+(o.visible?1:0)+mh(o.material)}
const pend=new Map(),NEVER=new WeakSet(),BAD=new WeakSet(),TRY=new WeakMap();
// 숫자 스냅샷(문자열 비교보다 수십 배 빠름): 월드행렬 주요 6값 + 표시 여부
function snapA(ms){const a=new Float64Array(ms.length*7);for(let i=0;i<ms.length;i++){const e=ms[i].matrixWorld.elements,b=i*7;a[b]=e[0];a[b+1]=e[5];a[b+2]=e[10];a[b+3]=e[12];a[b+4]=e[13];a[b+5]=e[14];a[b+6]=ms[i].visible?1:0}return a}
function sameAt(o,a,i){const e=o.matrixWorld.elements,b=i*7;return a[b]===e[0]&&a[b+1]===e[5]&&a[b+2]===e[10]&&a[b+3]===e[12]&&a[b+4]===e[13]&&a[b+5]===e[14]&&a[b+6]===(o.visible?1:0)}
const uniqM=ms=>[...new Set(ms.map(o=>o.material))];
function visT(o,t){let q=o;while(q&&q!==t){if(!q.visible)return false;q=q.parent}return true}
function scan(){if(!MG.on||typeof S==='undefined')return;
 for(const t of S.children){if(MG.groups.has(t)||NEVER.has(t)||skipTop(t))continue;const ms=[];t.traverse(o=>{if(eligible(o)&&vis(o))ms.push(o)});if(ms.length<8){pend.delete(t);continue}
  const p=pend.get(t);if(!p){const U=uniqM(ms);pend.set(t,{ms,a:snapA(ms),U,f:mfp(U)});continue}
  pend.delete(t);const mc=mdiff(p.U,p.f);const ok=p.ms.filter((o,i)=>o.parent&&vis(o)&&sameAt(o,p.a,i)&&!(mc&&mc.has(o.material)));if(ok.length>=8)merge(t,ok)}}
function key(o){const g=o.geometry,a=Object.keys(g.attributes).sort().join(',');return mh(o.material)+'|'+a+'|'+(g.index?1:0)+'|'+o.castShadow+o.receiveShadow+'|'+o.renderOrder+'|'+o.frustumCulled}
function merge(t,ms){t.updateMatrixWorld(true);IV.copy(t.matrixWorld).invert();const B=new Map();for(const o of ms){const k=key(o);(B.get(k)||B.set(k,[]).get(k)).push(o)}
 const made=[],used=[];
 for(const[,L]of B){if(L.length<2)continue;
  try{const parts=L.map(o=>{const g=o.geometry.clone();T.multiplyMatrices(IV,o.matrixWorld);g.applyMatrix4(T);return g});
   const g=cat(parts);parts.forEach(p=>p.dispose());if(!g)continue;const o0=L[0];
   const m=new THREE.Mesh(g,o0.material);m.castShadow=o0.castShadow;m.receiveShadow=o0.receiveShadow;m.renderOrder=o0.renderOrder;m.frustumCulled=o0.frustumCulled;m.userData.noMerge=1;m.name='merged';m.raycast=NORAY0;
   t.add(m);made.push(m);for(const o of L){o.layers.disableAll();o.layers.enable(31);used.push(o)}}catch(e){console.warn('[merge]',e)}}
 if(!made.length)return;{const U=uniqM(used);MG.groups.set(t,{made,used,a:snapA(used),U,f:mfp(U)})}MG.saved+=used.length-made.length}
function cat(gs){const names=Object.keys(gs[0].attributes);let vc=0,ic=0;const idx=!!gs[0].index;for(const g of gs){vc+=g.attributes.position.count;ic+=idx?g.index.count:0}
 const out=new THREE.BufferGeometry();
 for(const n of names){const a0=gs[0].attributes[n],sz=a0.itemSize,arr=new Float32Array(vc*sz);let off=0;for(const g of gs){const a=g.attributes[n];if(!a||a.itemSize!==sz||a.isInterleavedBufferAttribute)return null;
   if(a.array instanceof Float32Array&&!a.normalized)arr.set(a.array.subarray(0,a.count*sz),off);else for(let i=0;i<a.count;i++)for(let c=0;c<sz;c++)arr[off+i*sz+c]=a.getComponent?a.getComponent(i,c):a.array[i*sz+c];off+=a.count*sz}
  out.setAttribute(n,new THREE.BufferAttribute(arr,sz))}
 if(idx){const I=vc>65535?new Uint32Array(ic):new Uint16Array(ic);let o=0,b=0;for(const g of gs){const s=g.index.array;for(let i=0;i<g.index.count;i++)I[o+i]=s[i]+b;o+=g.index.count;b+=g.attributes.position.count}out.setIndex(new THREE.BufferAttribute(I,1))}
 out.computeBoundingSphere();out.computeBoundingBox();return out}
function undo(t,r){for(const m of r.made){t.remove(m);m.geometry.dispose()}for(const o of r.used){o.layers.set(0)}MG.groups.delete(t);MG.saved-=r.used.length-r.made.length}
// 원본이 바뀌면 되돌림(바뀐 그룹은 다시 합치지 않음)
function watch(){for(const[t,r]of MG.groups){if(!t.parent){MG.groups.delete(t);continue}let bad=false;
  for(let i=0;i<r.used.length;i++){const o=r.used[i];if(!o.parent||!sameAt(o,r.a,i)||!visT(o,t)){bad=true;BAD.add(o)}}
  const mc=mdiff(r.U,r.f);if(mc){bad=true;for(const o of r.used)if(mc.has(o.material))BAD.add(o)}
  if(bad){undo(t,r);const n=(TRY.get(t)||0)+1;TRY.set(t,n);if(n>=4)NEVER.add(t)}}}
setInterval(()=>{try{watch()}catch(e){}},250);
setInterval(()=>{try{if(typeof P!=='undefined'&&P)scan()}catch(e){console.warn('[merge]',e)}},3000);

/* ---- 5) 비행기(P)·조종석(CK.G) 고정 부품 합치기 + 그림자 한 덩어리 ----
 - 루트 기준 상대 위치가 그대로인 부품만 재질별로 합침. 그림자는 재질과 상관없이 모양만 필요하므로 전부 한 덩어리(색은 안 그림)로.
 - 매 프레임 그리기 직전에 부품 위치·표시·재질(색·밝기·텍스처)을 검사해 하나라도 바뀌면 그 프레임부터 원본으로 되돌림.
 - 원본은 레이어 31로만 옮기므로 클릭 판정(레이캐스트)은 원본 그대로 동작(합친 덩어리는 클릭 판정 없음). */
{const ri=THREE.Raycaster.prototype.intersectObject,ris=THREE.Raycaster.prototype.intersectObjects;
 THREE.Raycaster.prototype.intersectObject=function(){this.layers.enable(31);return ri.apply(this,arguments)};
 THREE.Raycaster.prototype.intersectObjects=function(){this.layers.enable(31);return ris.apply(this,arguments)}}
const NORAY=function(){},VT=new WeakMap();
function mfp(U){const a=new Float64Array(U.length*12),r=[];U.forEach((m,i)=>{const b=i*12,c=m.color,e=m.emissive;a[b]=c?c.r:0;a[b+1]=c?c.g:0;a[b+2]=c?c.b:0;a[b+3]=e?e.r:0;a[b+4]=e?e.g:0;a[b+5]=e?e.b:0;a[b+6]=m.emissiveIntensity||0;a[b+7]=m.opacity;a[b+8]=m.visible?1:0;a[b+9]=m.version;a[b+10]=m.envMapIntensity||0;a[b+11]=m.roughness||0;r.push(m.map,m.emissiveMap,m.alphaMap,m.normalMap)});return{a,r}}
function mdiff(U,f){const t=mfp(U),ch=new Set();for(let i=0;i<t.a.length;i++)if(t.a[i]!==f.a[i])ch.add(U[i/12|0]);for(let i=0;i<t.r.length;i++)if(t.r[i]!==f.r[i])ch.add(U[i/4|0]);return ch.size?ch:null}
const SHM={};function shMat(side){return SHM[side]||(SHM[side]=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side}))}
function okShadow(m){return!m.alphaTest&&!m.alphaMap&&!m.transparent&&!m.isShaderMaterial&&m.onBeforeCompile===THREE.Material.prototype.onBeforeCompile&&!m.displacementMap}
function Merger(name,getRoot,skip){
 const PM={r:null,snap:null,tries:0,next:0,root:null};MG[name]=PM;
 const ok=o=>{const R0=PM.root;let q=o;while(q&&q!==R0){if(skip&&skip(q))return false;q=q.parent}return!!q};
 const collect=()=>{const ms=[];PM.root.traverse(o=>{if(eligible(o)&&vis(o)&&ok(o))ms.push(o)});return ms};
 const nodes=ms=>{const N=new Set();for(const o of ms){let q=o;while(q&&q!==PM.root){N.add(q);q=q.parent}}return[...N]};
 const uniq=ms=>[...new Set(ms.map(o=>o.material))];
 function merge(ms){const R0=PM.root;R0.updateMatrixWorld(true);IV.copy(R0.matrixWorld).invert();
  const rel=o=>{const g=o.geometry.clone();T.multiplyMatrices(IV,o.matrixWorld);g.applyMatrix4(T);return g};
  // 색만 다른 재질은 색을 정점에 구워 한 덩어리로(재질색×정점색 = 같은 결과). 그 외 속성은 모두 같아야 함
  const canBake=m=>(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshLambertMaterial||m.isMeshBasicMaterial)&&!m.isShaderMaterial&&m.onBeforeCompile===THREE.Material.prototype.onBeforeCompile&&m.color;
  const mhNC=m=>{const c=m.color.getHex();m.color.setHex(0xffffff);const v=m.vertexColors;m.vertexColors=true;let k;try{k='NC|'+mh(m)}finally{m.color.setHex(c);m.vertexColors=v}return k};
  const B=new Map();for(const o of ms){const g=o.geometry,m=o.material,bake=canBake(m),at=Object.keys(g.attributes).filter(a=>!bake||a!=='color').sort().join(','),k=(bake?mhNC(m):mh(m))+'|'+at+'|'+(g.index?1:0)+'|'+o.receiveShadow+'|'+o.renderOrder+'|'+o.frustumCulled;(B.get(k)||B.set(k,[]).get(k)).push(o)}
  const made=[],used=[],cast=[];
  for(const[k0,L]of B){if(L.length<2)continue;try{const bake=k0.startsWith('NC|')&&L.some(o=>o.material!==L[0].material||o.geometry.attributes.color);
   const parts=L.map(o=>{const g=rel(o);if(bake){const n=g.attributes.position.count,c=o.material.color,ca=o.material.vertexColors?g.attributes.color:null,arr=new Float32Array(n*3);for(let i=0;i<n;i++){const r=ca?ca.getX(i):1,gg=ca?ca.getY(i):1,b=ca?ca.getZ(i):1;arr[i*3]=r*c.r;arr[i*3+1]=gg*c.g;arr[i*3+2]=b*c.b}g.setAttribute('color',new THREE.BufferAttribute(arr,3))}return g});
   const g=cat(parts);parts.forEach(q=>q.dispose());if(!g)continue;const o0=L[0];
   let mat=o0.material;if(bake){mat=o0.material.clone();mat.color.setHex(0xffffff);mat.vertexColors=true;(PM.mats||(PM.mats=[])).push(mat)}
   const m=new THREE.Mesh(g,mat);m.castShadow=o0.castShadow&&!okShadow(o0.material);m.receiveShadow=o0.receiveShadow;m.renderOrder=o0.renderOrder;m.frustumCulled=o0.frustumCulled;m.userData.noMerge=1;m.name='merged';m.raycast=NORAY;R0.add(m);made.push(m);for(const o of L){o.layers.disableAll();o.layers.enable(31);used.push(o)}}catch(e){console.warn('[merge '+name+']',e)}}
  // 그림자: 합친 부품 + 혼자 남은 부품까지, 그림자 면 방향별 한 덩어리
  const SB=new Map();for(const o of ms){if(!o.castShadow||!okShadow(o.material))continue;const m=o.material,sd=m.shadowSide!=null?m.shadowSide:m.side;(SB.get(sd)||SB.set(sd,[]).get(sd)).push(o)}
  const shadow=[];for(const[sd,L]of SB){if(!L.length)continue;try{const parts=L.map(o=>{const g=new THREE.BufferGeometry();g.setAttribute('position',o.geometry.attributes.position);if(o.geometry.index)g.setIndex(o.geometry.index);const c=g.clone();T.multiplyMatrices(IV,o.matrixWorld);c.applyMatrix4(T);return c});
   const allIdx=parts.every(q=>q.index),pp=allIdx?parts:parts.map(q=>q.index?q.toNonIndexed():q);const g=cat(pp);if(!g)continue;
   const m=new THREE.Mesh(g,shMat(sd));m.castShadow=true;m.receiveShadow=false;m.frustumCulled=false;m.userData.noMerge=1;m.name='mergedShadow';m.raycast=NORAY;m.renderOrder=-1e6;R0.add(m);made.push(m);for(const o of L){o.castShadow=false;cast.push(o)}}catch(e){console.warn('[shadow '+name+']',e)}}
  if(!made.length)return;const all=[...new Set([...used,...cast])],N=nodes(all),U=uniq(all);PM.r={made,used,cast,N,a:nsnap(N),U,f:mfp(U)};MG.saved+=used.length+cast.length-made.length}
 function undo(){const r=PM.r;if(!r)return;PM.undos=(PM.undos||0)+1;for(const m of r.made){if(m.parent)m.parent.remove(m);m.geometry.dispose()}for(const o of r.used)o.layers.set(0);for(const o of r.cast)o.castShadow=true;MG.saved-=r.used.length+r.cast.length-r.made.length;PM.r=null;if(PM.mats){PM.mats.forEach(m=>m.dispose());PM.mats=null}PM.snap=null;PM.next=performance.now()+3000}
 function check(){const r=PM.r;if(!r)return;const R0=getRoot();if(!R0||R0!==PM.root||r.made[0].parent!==R0){undo();return}
  const mc=mdiff(r.U,r.f);if(mc){for(const o of r.used.concat(r.cast))if(mc.has(o.material))BAD.add(o);undo();PM.tries++;return}
  const bad=ndiff(r.N,r.a);if(bad.length){const S2=new Set(bad.filter(q=>{const b=r.N.indexOf(q)*11;return r.a[b]!==q.position.x||r.a[b+1]!==q.position.y||r.a[b+2]!==q.position.z||r.a[b+3]!==q.quaternion.x||r.a[b+4]!==q.quaternion.y||r.a[b+5]!==q.quaternion.z||r.a[b+6]!==q.quaternion.w||r.a[b+7]!==q.scale.x||r.a[b+8]!==q.scale.y||r.a[b+9]!==q.scale.z}));
   const now=performance.now();for(const q of bad)if(!S2.has(q)){const t=(VT.get(q)||[]).filter(x=>now-x<10000);t.push(now);VT.set(q,t);if(t.length>=3)S2.add(q)}
   for(const o of r.used.concat(r.cast)){let q=o;while(q&&q!==PM.root){if(S2.has(q)){BAD.add(o);break}q=q.parent}}undo();if(S2.size)PM.tries++}}
 function scan(){const R0=getRoot();if(!MG.on||PM.r||PM.tries>12||!R0||!vis(R0)||performance.now()<PM.next)return;
  if(!PM.snap){PM.root=R0;const ms=collect();if(ms.length<8)return;const N=nodes(ms),U=uniq(ms);PM.snap={ms,N,a:nsnap(N),U,f:mfp(U),R0};return}
  const sn=PM.snap;PM.snap=null;if(sn.R0!==R0)return;const mc=mdiff(sn.U,sn.f);if(mc)for(const o of sn.ms)if(mc.has(o.material))BAD.add(o);const bad=new Set(ndiff(sn.N,sn.a));const good=sn.ms.filter(o=>{if(!o.parent||!vis(o)||BAD.has(o))return false;let q=o;while(q&&q!==R0){if(bad.has(q))return false;q=q.parent}return true});if(good.length>=8){PM.root=R0;merge(good)}}
 setInterval(()=>{try{scan()}catch(e){console.warn('[merge '+name+']',e)}},1500);
 return check}
function nsnap(N){const a=new Float64Array(N.length*11);N.forEach((q,i)=>{const b=i*11;a[b]=q.position.x;a[b+1]=q.position.y;a[b+2]=q.position.z;a[b+3]=q.quaternion.x;a[b+4]=q.quaternion.y;a[b+5]=q.quaternion.z;a[b+6]=q.quaternion.w;a[b+7]=q.scale.x;a[b+8]=q.scale.y;a[b+9]=q.scale.z;a[b+10]=q.visible?1:0});return a}
function ndiff(N,a){const bad=[];for(let i=0;i<N.length;i++){const q=N[i],b=i*11;if(a[b]!==q.position.x||a[b+1]!==q.position.y||a[b+2]!==q.position.z||a[b+3]!==q.quaternion.x||a[b+4]!==q.quaternion.y||a[b+5]!==q.quaternion.z||a[b+6]!==q.quaternion.w||a[b+7]!==q.scale.x||a[b+8]!==q.scale.y||a[b+9]!==q.scale.z||a[b+10]!==(q.visible?1:0))bad.push(q)}return bad}
const ckG=()=>typeof CK!=='undefined'&&CK&&CK.G||null;
const checks=[
 Merger('plane',()=>typeof P!=='undefined'&&P||null,q=>q===ckG()||(window.CABV&&CABV.G===q)),
 Merger('cockpit',ckG,null)];
{const _r=R.render;let bz=false;R.render=function(sc,cam){if(!bz&&sc===S&&cam===C){bz=true;for(const c of checks)try{c()}catch(e){}try{window.PERF_INST&&PERF_INST.tick(cam)}catch(e){}try{window.PERF_LIGHT&&PERF_LIGHT.tick(cam)}catch(e){}bz=false}return _r.apply(this,arguments)}}
MG.undoAll=()=>{for(const[t,r]of[...MG.groups])undo(t,r)};
})();

/* ===== 6) 화면 밖 인스턴스 빼기: 컬링이 꺼진 큰 인스턴스 묶음(마을 나무·도시 건물 등)
 - 500m 칸으로 나눠, 카메라 시야나 그 수면 반사 시야(거울)에 걸리는 칸의 인스턴스만 앞으로 모아 그림. 안 보이는 것만 빠지므로 화면은 동일.
 - 그림자를 드리우는 묶음, 매 프레임 바뀌는 묶음, 다른 코드가 나중에 고치는 묶음은 건드리지 않음(고치면 즉시 원래대로). */
(function(){
const IN=window.PERF_INST={list:[],on:!/[?&]noinst/.test(location.search)},SEEN=new WeakSet(),pend=new Map();
const FR=new THREE.Frustum(),M4=new THREE.Matrix4(),BX=new THREE.Box3(),CS=500;
function cand(o){return o.isInstancedMesh&&o.parent===S&&!o.frustumCulled&&!o.castShadow&&o.count>=200&&o.instanceMatrix.usage!==THREE.DynamicDrawUsage&&!SEEN.has(o)&&!/^treeNear/.test(o.name)}
function scan(){if(!IN.on||typeof S==='undefined')return;
 for(const o of S.children){if(!cand(o))continue;const v=[o.instanceMatrix.version,o.instanceColor?o.instanceColor.version:-1,o.count];const p=pend.get(o);
  if(!p){pend.set(o,v);continue}pend.delete(o);if(p[0]!==v[0]||p[1]!==v[1]||p[2]!==v[2])continue;adopt(o)}}
function adopt(o){SEEN.add(o);const n=o.count,g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const r0=g.boundingSphere.radius,c0=g.boundingSphere.center,A=o.instanceMatrix.array;
 const om=A.slice(0,n*16),oc=o.instanceColor?o.instanceColor.array.slice(0,n*3):null;const cells=new Map();let rmax=0;
 for(let k=0;k<n;k++){const e=k*16,sx=Math.hypot(A[e],A[e+1],A[e+2]),sy=Math.hypot(A[e+4],A[e+5],A[e+6]),sz=Math.hypot(A[e+8],A[e+9],A[e+10]),sc=Math.max(sx,sy,sz),r=r0*sc+1;
  const x=A[e+12]+c0.x*sx,y=A[e+13]+c0.y*sy,z=A[e+14]+c0.z*sz;const key=Math.floor(x/CS)+','+Math.floor(z/CS);let c=cells.get(key);if(!c)cells.set(key,c={ix:[],b:new THREE.Box3(new THREE.Vector3(1e9,1e9,1e9),new THREE.Vector3(-1e9,-1e9,-1e9))});
  if(r>rmax)rmax=r;c.ix.push(k);c.b.min.x=Math.min(c.b.min.x,x-r);c.b.min.y=Math.min(c.b.min.y,y-r);c.b.min.z=Math.min(c.b.min.z,z-r);c.b.max.x=Math.max(c.b.max.x,x+r);c.b.max.y=Math.max(c.b.max.y,y+r);c.b.max.z=Math.max(c.b.max.z,z+r)}
 const cl=[...cells.values()];if(o.matrixWorld)for(const c of cl)c.b.applyMatrix4(o.matrixWorld);
 IN.list.push({o,n,om,oc,cl,rmax,vis:new Uint8Array(cl.length).fill(2),ver:-1,cver:-1})}
function release(it){const o=it.o;if(it.off){o.layers.set(0);it.off=0}o.instanceMatrix.array.set(it.om);if(it.oc&&o.instanceColor)o.instanceColor.array.set(it.oc);o.count=it.n;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;IN.list.splice(IN.list.indexOf(it),1)}
IN.tick=function(cam){if(!IN.list.length)return;cam.updateMatrixWorld();M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);FR.setFromProjectionMatrix(M4);
 for(const it of IN.list.slice()){const o=it.o;if(!o.parent){IN.list.splice(IN.list.indexOf(it),1);continue}
  if(it.ver>=0&&(o.instanceMatrix.version!==it.ver||(o.instanceColor&&o.instanceColor.version!==it.cver))){release(it);continue}
  let ch=false;for(let i=0;i<it.cl.length;i++){const b=it.cl[i].b;BX.min.set(b.min.x,-b.max.y,b.min.z);BX.max.set(b.max.x,-b.min.y,b.max.z);const v=FR.intersectsBox(b)||FR.intersectsBox(BX)?1:0;if(v!==it.vis[i]){it.vis[i]=v;ch=true}}
  if(!ch)continue;const A=o.instanceMatrix.array,Cc=o.instanceColor&&it.oc?o.instanceColor.array:null;let w=0;
  for(let i=0;i<it.cl.length;i++){if(!it.vis[i])continue;for(const k of it.cl[i].ix){A.set(it.om.subarray(k*16,k*16+16),w*16);if(Cc)Cc.set(it.oc.subarray(k*3,k*3+3),w*3);w++}}
  o.count=w;if(w===0){if(!it.off){o.layers.disableAll();o.layers.enable(31);it.off=1}}else if(it.off){o.layers.set(0);it.off=0}o.instanceMatrix.needsUpdate=true;if(Cc)o.instanceColor.needsUpdate=true;it.ver=o.instanceMatrix.version;it.cver=o.instanceColor?o.instanceColor.version:-1}};
// 다른 카메라(반사 제외)가 장면을 그리면 그 순간은 전체를 그림
{const _r=R.render;R.render=function(sc,cam){if(sc===S&&cam!==C&&!window.__inRefl&&IN.list.length){for(const it of IN.list.slice())release(it)}return _r.apply(this,arguments)}}
setInterval(()=>{try{scan()}catch(e){console.warn('[inst]',e)}},2000);
})();

/* ===== 7) 먼 지형 한 단계 더 단순화: 기존 3단계(1·2·4칸) 뒤에 8칸 단계 추가, 단계 거리도 조금 당김 =====
 - 정점·색·법선은 그대로, 먼 덩어리의 삼각형만 줄임. 이웃 틈은 기존 치마(skirt)가 가림. ?noterrlod8 로 끔 */
(function(){if(!/[?&]terrlod8/.test(location.search))return;// 기본 꺼짐(먼 지형 디테일 유지). ?terrlod8 로만 켬
const MOB=matchMedia('(pointer:coarse)').matches;let I8=null,ready=false,TL=null;
function mk(n,k){const a=[];for(let j=0;j<n;j+=k)for(let i=0;i<n;i+=k){const A=j*(n+1)+i,B=A+k,C2=A+k*(n+1),D=C2+k;a.push(A,C2,B,B,C2,D)}return new THREE.BufferAttribute(new Uint16Array(a),1)}
function init(){TL=window.TERR_LOD;if(!TL||TL.off||typeof CS==='undefined'||CS%8)return false;I8=mk(CS,8);TL.d1=MOB?3000:3500;TL.d2=MOB?6000:7000;TL.d3=MOB?9000:11000;ready=true;return true}
let fr=0;(function loop(){try{if(!ready)init();if(ready&&(++fr&3)===1){const cp=C.position;
 for(const m of TL.list){const x0=m.position.x,z0=m.position.z,dx=Math.max(x0-cp.x,0,cp.x-(x0+CH)),dz=Math.max(z0-cp.z,0,cp.z-(z0+CH)),d=Math.hypot(dx,dz,Math.max(0,cp.y-600)*.5),u=m.userData;
  if(u.lv===2){if(m.geometry.index!==I8)u.i4=m.geometry.index;if(d>TL.d3+250&&m.geometry.index!==I8)m.geometry.setIndex(I8);else if(d<TL.d3&&m.geometry.index===I8&&u.i4)m.geometry.setIndex(u.i4)}}}}catch(e){console.warn('terrLOD8',e)}requestAnimationFrame(loop)})();
})();

/* ===== 8) ?fps : 개발자용 성능 표시 (FPS·프레임 시간·그리기 호출·삼각형·해상도 등) ===== */
(function(){if(!/[?&]fps/.test(location.search))return;
const d=document.createElement('div');d.id='fpsDev';d.style.cssText='position:fixed;left:6px;top:calc(env(safe-area-inset-top,0px) + 54px);z-index:99999;font:11px/1.35 ui-monospace,Menlo,monospace;color:#d7ffd9;background:rgba(0,0,0,.72);padding:6px 8px;border-radius:6px;pointer-events:none;white-space:pre;min-width:170px';
document.body.appendChild(d);R.info.autoReset=false;
let fr=0,t0=performance.now(),last=t0,mx=0,acc=0,ft=[],calls=0,tris=0,rn=0;
const _r=R.render;R.render=function(){rn++;return _r.apply(this,arguments)};
(function loop(now){const dt=now-last;last=now;if(dt>0){ft.push(dt);if(dt>mx)mx=dt}
 const I=R.info.render;calls+=I.calls;tris+=I.triangles;fr++;R.info.reset();
 if(now-t0>=500){const fps=fr*1000/(now-t0),avg=(now-t0)/Math.max(1,fr),sorted=ft.slice().sort((a,b)=>a-b),p95=sorted[Math.floor(sorted.length*.95)]||avg;
  const sz=new THREE.Vector2();R.getDrawingBufferSize(sz);const mem=performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576)+'MB':'-';
  const col=fps>=55?'#7dff8a':fps>=40?'#ffd84d':'#ff6b6b';
  d.innerHTML='<b style="color:'+col+';font-size:15px">'+fps.toFixed(0)+' FPS</b>\n'+
   '프레임 '+avg.toFixed(1)+'ms  최대 '+mx.toFixed(0)+'ms  p95 '+p95.toFixed(0)+'\n'+
   '그리기 '+Math.round(calls/fr)+'  삼각형 '+(tris/fr/1e6).toFixed(2)+'M\n'+
   '렌더 호출 '+(rn/fr).toFixed(1)+'  해상도 '+sz.x+'x'+sz.y+' @'+R.getPixelRatio().toFixed(2)+(window.DYNRES?' (자동 '+Math.round(DYNRES.K[DYNRES.lv]*100)+'%)':'')+'\n'+
   '텍스처 '+R.info.memory.textures+'  지오메트리 '+R.info.memory.geometries+'  JS '+mem+'\n'+
   '합침 '+(window.PERF_MERGE?PERF_MERGE.saved:0)+'  화면밖 묶음 '+(window.PERF_INST?PERF_INST.list.length:0)+'  지형LOD '+(window.TERR_LOD&&TERR_LOD.lv?TERR_LOD.lv.join('/'):'-');
  t0=now;fr=0;ft=[];mx=0;calls=0;tris=0;rn=0}
 requestAnimationFrame(loop)})(performance.now());
})();

/* ===== 9) ?fps 진단 버튼: 항목을 하나씩 꺼서 FPS 변화로 병목 찾기 + GPU 이름 표시 ===== */
(function(){if(!/[?&]fps/.test(location.search))return;
let gpu='?';try{const gl=R.getContext(),e=gl.getExtension('WEBGL_debug_renderer_info');gpu=e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}catch(e){}
const box=document.createElement('div');box.style.cssText='position:fixed;left:6px;top:calc(env(safe-area-inset-top,0px) + 150px);z-index:99999;font:11px ui-monospace,Menlo,monospace;color:#cfe;background:rgba(0,0,0,.72);padding:5px 6px;border-radius:6px;max-width:260px';
box.innerHTML='<div style="margin-bottom:4px;word-break:break-all">GPU: '+String(gpu).replace(/</g,'')+'</div>';document.body.appendChild(box);
const ocean=()=>{let o=null;if(window.WATER&&WATER.mat)S.traverse(x=>{if(!o&&x.material===WATER.mat)o=x});return o};
const skyL=()=>S.children.filter(o=>o.isMesh&&o.material&&o.material.isShaderMaterial&&!(window.WATER&&o.material===WATER.mat));
const terr=()=>typeof tMat!=='undefined'?S.children.filter(o=>o.isMesh&&o.material===tMat):[];
const inst=()=>S.children.filter(o=>o.isInstancedMesh);
const OFF={};let prS=null;
const T=[['ocean','바다',()=>{const o=ocean();return o?[o]:[]}],['sky','하늘',skyL],['terr','지형',terr],['inst','나무·건물',inst],['plane','기체',()=>typeof P!=='undefined'&&P?[P]:[]]];
function mk(lbl,fn){const b=document.createElement('button');b.textContent=lbl;b.style.cssText='margin:2px;padding:3px 6px;font:11px ui-monospace,Menlo,monospace;background:#234;color:#cfe;border:1px solid #567;border-radius:4px;cursor:pointer';b.onclick=()=>{fn(b)};box.appendChild(b);return b}
const mark=(b,off)=>{b.style.background=off?'#722':'#234';b.style.textDecoration=off?'line-through':''};
for(const[k,l,get]of T)mk(l,b=>{OFF[k]=!OFF[k];mark(b,OFF[k]);if(!OFF[k])for(const o of get())o.visible=true});
mk('후처리',b=>{if(window.POST){POST.on=!POST.on;mark(b,!POST.on)}});
mk('그림자',b=>{try{sunL.castShadow=!sunL.castShadow;mark(b,!sunL.castShadow)}catch(e){}});
mk('반사',b=>{if(window.WATER){WATER.refl=!WATER.refl;if(!WATER.refl&&WATER.U)WATER.U.useR.value=0;mark(b,!WATER.refl)}});
mk('해상도½',b=>{if(prS==null){prS=R.getPixelRatio();if(window.DYNRES)DYNRES.on=false;R.setPixelRatio(prS*.5);mark(b,1)}else{R.setPixelRatio(prS);prS=null;if(window.DYNRES)DYNRES.on=true;mark(b,0)}});
mk('HUD·계기',b=>{const on=!b._o;b._o=on;mark(b,on);for(const id of['hudc','pfd','cockpit','thr','L','Rt'])try{const e=document.getElementById(id);if(e)e.style.visibility=on?'hidden':''}catch(e){}});
(function loop(){for(const[k,,get]of T)if(OFF[k])for(const o of get())o.visible=false;requestAnimationFrame(loop)})();
})();

/* ===== 10) 조명 계산 줄이기 + 셰이더 미리 컴파일 =====
 - 화면에 영향을 줄 수 없는 점·스포트 조명(밝기 0, 또는 빛이 닿는 범위가 카메라 시야·수면 반사 시야에 안 걸림)은 계산에서 뺌. 기여 0 → 화면 동일.
   스포트 조명은 실제 원뿔(각도·거리)을 감싸는 구로 판정, 점 조명은 거리 구로 판정.
 - 켜진 조명 개수를 몇 단계(점 0/4/8/전체, 스포트 0/4/전체)로 올림해 맞춤(모자란 만큼은 기여 0 인 조명으로 채움) → 조명 조합 수가 적어
   로딩 뒤 백그라운드에서 그 조합 전부 + 숨은 물체(조종석 등) 셰이더를 병렬 컴파일해 둠 → 처음 켜지거나 시점 바꿀 때 멈칫 없음.
 - .visible 은 건드리지 않고 레이어(31)로만 뺌. 매 프레임 그리기 직전에 판단. ?nolightcull 로 끔, ?noprecompile 로 미리 컴파일 끔. */
(function(){if(/[?&]nolightcull/.test(location.search))return;
const LT=window.PERF_LIGHT={list:[],off:0,combos:new Set(),done:new Set(),busy:false},FR=new THREE.Frustum(),M4=new THREE.Matrix4(),SP=new THREE.Sphere(),WP=new THREE.Vector3(),TP=new THREE.Vector3();let fr=0;
// 조명 개수 단계(고정값). 실제 조명이 모자라면 밝기 0 인 '빈 조명'으로 채워 항상 이 개수 → 셰이더 조합이 몇 개로 고정되어 비행 중 재컴파일 없음
const BP=[4,12,24],BS=[0,8,16,32],LOW=[4,0];
const PAD={p:[],s:[]};
function pad(kind,n){const a=PAD[kind];while(a.length<n){const l=kind==='p'?new THREE.PointLight(0xffffff,0,1,2):new THREE.SpotLight(0xffffff,0,1,.1,0,2);l.position.set(0,-1e6,0);l.castShadow=false;l.userData.lpad=1;l.name='lpad';l.layers.disableAll();l.layers.enable(31);if(l.target){l.target.position.set(0,-1e6-1,0);S.add(l.target)}S.add(l);a.push(l)}return a}
function collect(){LT.list=[];S.traverse(o=>{if((o.isPointLight||o.isSpotLight)&&!o.castShadow&&!o.userData.lpad)LT.list.push(o)})}
function chainVis(o){let q=o;while(q){if(!q.visible)return false;q=q.parent}return true}
const on=l=>{if(!(l.layers.mask&1))l.layers.set(0)},off=l=>{if(l.layers.mask&1){l.layers.disableAll();l.layers.enable(31)}};
function bucket(n,B){for(const b of B)if(n<=b)return b;return n}
function reach(l){l.getWorldPosition(WP);const d=l.distance;
 if(l.isSpotLight&&l.target){l.target.getWorldPosition(TP);TP.sub(WP);const len=TP.length();if(len>1e-6){TP.multiplyScalar(1/len);const a=Math.min(l.angle,Math.PI/2),r=Math.sqrt(d*d/4+Math.pow(d*Math.sin(a),2));if(r<d){SP.center.copy(WP).addScaledVector(TP,d/2);SP.radius=r;return}}}
 SP.center.copy(WP);SP.radius=d}
function need(l){if(!(l.intensity>0))return false;if(!(l.distance>0))return true;reach(l);if(FR.intersectsSphere(SP))return true;SP.center.y=-SP.center.y;return FR.intersectsSphere(SP)}
// 목표 개수(점 bp, 스포트 bs)로 레이어 적용: 필요한 것 먼저, 모자라면 기여 0 인 실제 조명 → 그래도 모자라면 빈 조명
function applyCounts(P0,S0,bp,bs){for(const[L,b,kind]of[[P0,bp,'p'],[S0,bs,'s']]){let c=0;for(const x of L){if(x.n){on(x.l);c++}}
  for(const x of L){if(!x.n){if(c<b){on(x.l);c++}else off(x.l)}}
  const pd=pad(kind,Math.max(0,b-c));for(let i=0;i<pd.length;i++){if(c<b){on(pd[i]);c++}else off(pd[i])}}
 return bp+'/'+bs}
let cur=null;
let CG=null,CL=null;function cstep(){if(!CG){CG=(function*(){const st=[S];while(st.length){const o=st.pop();yield o;for(const c of o.children)st.push(c)}})();CL=[]}for(let k=0;k<1500;k++){const r=CG.next();if(r.done){LT.list=CL;CG=null;return}const o=r.value;if((o.isPointLight||o.isSpotLight)&&!o.castShadow&&!o.userData.lpad)CL.push(o)}}
const ready=k=>LT.done.has(k)||LT.combos.has(k);let warmFn=null;
LT.tick=function(cam){if(!LT.list.length)collect();else if(CG||(++fr%120)===0)cstep();cam.updateMatrixWorld();M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);FR.setFromProjectionMatrix(M4);
 const P0=[],S0=[];let np=0,ns=0,nOff=0;
 for(const l of LT.list){if(!chainVis(l))continue;const n=need(l);(l.isSpotLight?S0:P0).push({l,n});if(n){if(l.isSpotLight)ns++;else np++}else nOff++}
 // 셰이더 조합은 딱 두 개만 씀: LOW(점4/스포트0, 보통 비행) · HIGH(지금까지 켜진 조명 최대 개수, 공항 조명이 보일 때).
 // 두 조합 모두 항상 컴파일해 둠(새 셰이더가 생기면 그 순간 다른 조합도 같이 컴파일) → 전환은 즉시, 비행 중 긴 멈춤 없음.
 let lp=0,ls=0;for(const x of P0)if(x.l.intensity>0)lp++;for(const x of S0)if(x.l.intensity>0)ls++;
 LT.fp=Math.max(LT.fp||0,bucket(lp,[4,7]));LT.fs=Math.max(LT.fs||0,bucket(ls,[0,3]));/* 단계로 올림: 항법등·착륙등이 하나씩 켜질 때마다 새 조합이 생기던 것을 4/7, 0/3 으로 묶음(89-viewwarm 이 미리 컴파일) */cur={P0,S0};
 const now=performance.now(),fitsLow=np<=LOW[0]&&ns<=LOW[1];if(!fitsLow)LT.hiT=now;
 const useLow=/[?&]lightlow/.test(location.search)&&fitsLow&&now-(LT.hiT||0)>4000;
 const bp=useLow?LOW[0]:LT.fp,bs=useLow?LOW[1]:LT.fs;
 // 새 셰이더가 생겼으면 반대쪽 조합도 지금 같이 컴파일(어차피 멈추는 순간에 몰아서)
 const pc=R.info.programs?R.info.programs.length:0;
 if(LT.key&&LT.pc!==pc&&!LT.dual){LT.dual=1;const ob=useLow?LT.fp:LOW[0],os=useLow?LT.fs:LOW[1];
  try{applyCounts(P0,S0,ob,os);R.compile(S,cam)}catch(e){console.warn('[light dual]',e)}LT.dual=0;LT.pc=R.info.programs?R.info.programs.length:0;LT.duals=(LT.duals||0)+1}
 const k=applyCounts(P0,S0,bp,bs);LT.combos.add(k);LT.off=nOff;LT.key=k;LT.tot=[P0.length,S0.length]};
/* ---- 미리 컴파일: 로딩 화면·메뉴에서만(비행 중 백그라운드 컴파일은 그 자체로 멈칫을 만들어서 안 함) ---- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function inFlight(){try{const ld=document.getElementById('load'),mn=document.getElementById('menu');const lv=ld&&!ld.hidden&&getComputedStyle(ld).display!=='none',mv=mn&&!mn.hidden&&getComputedStyle(mn).display!=='none';return!(lv||mv)}catch(e){return true}}
async function warm(bp,bs){if(!cur)return;const k=bp+'/'+bs;const saveL=LT.list.map(l=>l.layers.mask),saveP=[...PAD.p,...PAD.s].map(l=>l.layers.mask);let pr;
 try{applyCounts(cur.P0.map(x=>({l:x.l,n:false})),cur.S0.map(x=>({l:x.l,n:false})),bp,bs);pr=R.compileAsync(S,C)}catch(e){console.warn('[precompile]',e)}
 finally{LT.list.forEach((l,i)=>{l.layers.mask=saveL[i]});[...PAD.p,...PAD.s].forEach((l,i)=>{if(i<saveP.length)l.layers.mask=saveP[i];else{l.layers.disableAll();l.layers.enable(31)}})}
 if(pr)try{await pr}catch(e){}LT.done.add(k)}
warmFn=warm;LT.warm=warm;LT.collect=collect;
if(/[?&]noprecompile/.test(location.search))return;
LT.warmAll=async function(force){const todo=[];for(const p of BP.slice(0,2))for(const q of BS.slice(0,3)){const k=p+'/'+q;if(!ready(k))todo.push([p,q])}
 for(const[p,q]of todo){if(!force&&inFlight())return false;await warm(p,q);await wait(50)}return true};
if(!/[?&]precompile/.test(location.search))return;
(async function run(){LT.busy=true;
 for(;;){await wait(1000);try{if(typeof P!=='undefined'&&P&&cur&&!inFlight()){if(await LT.warmAll())break}}catch(e){console.warn('[precompile]',e)}}
 LT.busy=false})();
})();

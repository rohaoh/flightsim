/* ===== 끝없는 세계: 지도 밖 바다 너머로 시드 기반 섬·대륙이 계속 이어짐 =====
 - 기존 지도(TOX/TOZ/TW/TH) 안쪽은 그대로. 지도 경계에서 2.5km 까지는 깊어지는 바다,
   그 너머는 시드(SEED)로 정해지는 큰 잡음으로 섬·대륙(해변·평야·숲·산맥·설산)이 무한히 생김. 같은 시드면 같은 세계.
 - terrain() 을 감싸 지도 밖 높이를 돌려주므로 충돌·고도계·그림자·나무 배치가 모두 그대로 동작.
 - 카메라 주변 2km 덩어리를 거리순으로 하나씩 만듦(기존 buildTerrainChunk / buildTreeChunk 그대로 사용 → 같은 질감·LOD·나무 임포스터).
 - 바다: 지도 밖 수심 텍스처를 카메라 주변 24km 로 다시 구워 섬 둘레에 얕은 물·해안 거품이 생김.
 ?noworld 로 끄기. */
(function(){'use strict';
if(/[?&]noworld/.test(location.search)||typeof terrain!=='function'||typeof buildTerrainChunk!=='function')return;
const MOB=matchMedia('(pointer:coarse)').matches;
const BX0=500-13700*MAPSZ,BX1=500+13700*MAPSZ,BZ0=-5750-14700*MAPSZ,BZ1=-5750+14700*MAPSZ;
const s1=(SEED%997)*.731+13.1,s2=(SEED%991)*.517+71.7,s3=(SEED%983)*.293+5.3;
const edgeD=(x,z)=>{const a=Math.max(0,BX0-x,x-BX1),b=Math.max(0,BZ0-z,z-BZ1);return Math.hypot(a,b)};
function outer(x,z,ed){
 const mk=cl((ed-2500)/3500,0,1),m=mk*mk*(3-2*mk),deep=-6-Math.min(220,ed*.035);
 if(m<=0)return deep;
 const v=nz(x*.00007+s1,z*.00007+s2)*.58+nz(x*.00027+s2,z*.00027+s3)*.3+nz(x*.0011+s3,z*.0011+s1)*.12;
 const t=(v-.56)/.07*m-(1-m)*3;
 if(t<=0)return Math.max(deep,-1.5+t*55);
 const tt=Math.min(t,4),r=1-Math.abs(nz(x*.00055+s3,z*.00055+s1)*2-1),mtn=Math.pow(r,3)*cl((t-.6)/1.6,0,1)*620*nz(x*.00021+s2,z*.00021+s1);
 let h=2.2+tt*14+mtn;
 if(h>6)h+=(nz(x*.004,z*.004)*2-1)*Math.min(30,h*.2)+(nz(x*.018,z*.018)-.5)*Math.min(8,h*.08);
 return h}
const _terrain=terrain;
terrain=function(x,z){const ed=edgeD(x,z);if(ed<=0)return _terrain(x,z);return outer(x,z,ed)};
const WEXT=window.WEXT={built:new Set(),q:null,n:0,outer:(x,z)=>outer(x,z,edgeD(x,z))};
// 덩어리 스트리밍
const R=MOB?6:8,MAXC=MOB?140:260;
const inside=(ci,cj)=>ci>=0&&cj>=0&&ci<CNX&&cj<CNZ;
function hasLand(ci,cj){const x0=X0+ci*CH,z0=Z0+cj*CH;let mx=-1e9;for(let j=0;j<=6;j++)for(let i=0;i<=6;i++){const h=terrain(x0+i*CH/6,z0+j*CH/6);if(h>mx)mx=h}return mx>-1.2}
let job=null,scanT=0;
function pick(){const cp=C.position,ci0=Math.floor((cp.x-X0)/CH),cj0=Math.floor((cp.z-Z0)/CH);let best=null,bd=1e18;
 for(let dj=-R;dj<=R;dj++)for(let di=-R;di<=R;di++){const ci=ci0+di,cj=cj0+dj,k=ci+','+cj;if(inside(ci,cj)||WEXT.built.has(k))continue;const d=di*di+dj*dj;if(d>R*R||d>=bd)continue;best=[ci,cj,k];bd=d}
 return best}
function tick(){if(typeof C==='undefined')return;const now=performance.now();
 if(!job){if(now-scanT<250||own.size>=MAXC)return;scanT=now;const p=pick();if(!p)return;WEXT.built.add(p[2]);
  if(!hasLand(p[0],p[1]))return;job={g:buildTerrainChunk(p[0],p[1]),t:buildTreeChunk(p[0],p[1]),ph:0};WEXT.n++}
 const t0=performance.now();
 while(job&&performance.now()-t0<(MOB?4:7)){const it=job.ph?job.t:job.g,r=it.next();if(r.done){if(job.ph)job=null;else job.ph=1}}}
// 멀어진 덩어리 정리(메모리 상한 유지): 카메라에서 R+3 덩어리보다 먼 지도 밖 지형·나무를 해제
const own=new Map();let lastS=0;
function track(){for(const o of S.children){if(o.userData.wx!==undefined||!(o.isMesh||o.isInstancedMesh||o.isGroup))continue;const p=o.position,ud=o.userData;
  let ci,cj;if(ud.c){ci=Math.floor((ud.c[0]-X0)/CH);cj=Math.floor((ud.c[1]-Z0)/CH)}else if(o.isMesh&&o.material===tMat){ci=Math.round((p.x-X0)/CH);cj=Math.round((p.z-Z0)/CH)}else{ud.wx=null;continue}
  if(inside(ci,cj)){ud.wx=null;continue}ud.wx=ci+','+cj;const k=ud.wx;if(!own.has(k))own.set(k,[]);own.get(k).push(o)}}
function sweep(){const now=performance.now();if(now-lastS<3000||job)return;lastS=now;track();const cp=C.position,ci0=Math.floor((cp.x-X0)/CH),cj0=Math.floor((cp.z-Z0)/CH);
 for(const[k,list]of own){const[ci,cj]=k.split(',').map(Number);if(Math.max(Math.abs(ci-ci0),Math.abs(cj-cj0))<=R+3)continue;
  for(const o of list){S.remove(o);o.traverse(m=>{if(m.geometry&&m.geometry!==tIdx&&!m.geometry.userData.shared&&m.isMesh&&m.material===tMat)m.geometry.dispose()});
   if(typeof TREEM!=='undefined'){const i=TREEM.indexOf(o);if(i>=0)TREEM.splice(i,1)}
   if(window.TERR_LOD&&TERR_LOD.list){const i=TERR_LOD.list.indexOf(o);if(i>=0)TERR_LOD.list.splice(i,1)}}
  own.delete(k);WEXT.built.delete(k);WEXT.freed=(WEXT.freed||0)+1}}
WEXT.sweep=()=>{lastS=0;sweep()};
(function loop(){try{if(!(typeof inMenu!=='undefined'&&inMenu)){tick();sweep()}}catch(e){console.warn('[world]',e);job=null}requestAnimationFrame(loop)})();
// 지도 밖 수심 텍스처(카메라 주변)
const DN=MOB?160:256,SPAN=24000,dd=new Uint8Array(DN*DN*4),DT=new THREE.DataTexture(dd,DN,DN,THREE.RGBAFormat);DT.minFilter=DT.magFilter=THREE.LinearFilter;
let dcx=1e9,dcz=1e9;
function depthBake(){if(!window.WATER||!WATER.U||typeof C==='undefined')return;const cp=C.position;if(Math.hypot(cp.x-dcx,cp.z-dcz)<5000)return;
 if(edgeD(cp.x,cp.z)<=0&&edgeD(cp.x+SPAN/2*Math.sign(cp.x-500),cp.z)<=0&&edgeD(cp.x,cp.z+SPAN/2*Math.sign(cp.z+5750))<=0)return;
 dcx=Math.round(cp.x/1000)*1000;dcz=Math.round(cp.z/1000)*1000;const x0=dcx-SPAN/2,z0=dcz-SPAN/2,st2=SPAN/DN,DM=WATER.DMAX||250;
 for(let j=0;j<DN;j++)for(let i=0;i<DN;i++){const x=x0+(i+.5)*st2,z=z0+(j+.5)*st2,ed=edgeD(x,z),k=(j*DN+i)*4;
  const h=ed>0?outer(x,z,ed):-60,dep=Math.max(0,-h);dd[k]=Math.round(Math.sqrt(Math.min(1,dep/DM))*255);dd[k+1]=Math.round(Math.min(1,dep/9)*255);dd[k+3]=255}
 DT.needsUpdate=true;WATER.U.dm3.value=DT;WATER.U.bx3.value.set(x0,z0,SPAN,SPAN)}
setInterval(()=>{try{depthBake()}catch(e){console.warn('[world] depth',e)}},1500);
console.info('[world] 지도 밖 섬 생성 ON (seed '+SEED+')');
})();

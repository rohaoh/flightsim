/* ===== 지상 작업자: 도형 인물 → CC0 3D 인체 모델(Quaternius Universal Base Characters) =====
 - 기존 mkPerson 이 만든 관절 그룹(body·tor·hd·팔·다리)과 pplTick 의 보행/팔 뻗기/앉기 동작은 그대로 두고,
   매 프레임 그 관절 회전을 새 모델의 뼈대(UE 표준 휴머노이드)에 옮긴다. 작업 흐름·충돌·지도 표시 등 기존 코드는 손대지 않음.
 - 옷은 텍스처 대신 뼈 가중치 영역(셔츠·조끼·바지·작업화)에 사람마다 기존 색(조끼/셔츠/바지)을 칠하고, 조끼에는 반사띠.
   안전모·귀마개·태블릿 같은 기존 장비 메시는 새 모델의 머리/팔뚝 뼈에 옮겨 붙인다. 나머지 도형 몸은 숨김.
 - 파일: assets/people/{male,female}.glb(몸 약 4.6k 삼각형), {male,female}_{light,dark}.ktx2(피부 1024).
 - 모델을 못 불러오면 기존 도형 인물이 그대로 보인다. ?oldppl 로 끄기.
 출처: Quaternius "Universal Base Characters" Standard(무료판) — CC0 1.0 (quaternius.com) */
(function(){
if(/[?&]oldppl/.test(location.search)||typeof PPL==='undefined'||typeof pplTick!=='function')return;
const A=THREE.addons;if(!A||!A.GLTFLoader||!A.SkeletonUtils)return;
const PE=window.PEOPLE={ready:false,n:0,fail:0,src:{}};
const BASE='assets/people/';
/* ---------- 자료 불러오기 ---------- */
const gl=new A.GLTFLoader();gl.setKTX2Loader&&gl.setKTX2Loader(getKTX2());
const ktx=f=>getKTX2().loadAsync(BASE+f).then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=4;return t});
Promise.all([gl.loadAsync(BASE+'male.glb'),gl.loadAsync(BASE+'female.glb'),ktx('male_light.ktx2'),ktx('male_dark.ktx2'),ktx('female_light.ktx2'),ktx('female_dark.ktx2')])
 .then(([m,f,ml,md,fl,fd])=>{PE.src={male:{g:m,tex:[ml,md]},female:{g:f,tex:[fl,fd]}};prepSrc(PE.src.male);prepSrc(PE.src.female);PE.ready=true;scan()})
 .catch(e=>{PE.fail++;console.warn('[people] 모델 불러오기 실패 → 기존 도형 인물 유지',e)});
/* ---------- 원본 준비: 옷 영역(뼈 가중치) 속성 ---------- */
const REG={clavicle:0,upperarm:0,lowerarm:0,spine:1,pelvis:2,thigh:2,calf:2,foot:3,ball:3};
function prepSrc(s){const root=s.g.scene;let body=null;
 root.traverse(o=>{if(o.isSkinnedMesh){const n=o.geometry.index?o.geometry.index.count/3:0;if(!body||n>body.n)body={o,n}}});
 s.body=body.o.name;
 root.traverse(o=>{if(!o.isSkinnedMesh)return;const g=o.geometry,bn=o.skeleton.bones.map(b=>{const k=Object.keys(REG).find(k=>b.name.startsWith(k));return k==null?-1:REG[k]});
  const si=g.attributes.skinIndex,sw=g.attributes.skinWeight,N=si.count,r=new Float32Array(N*4);
  for(let i=0;i<N;i++)for(let c=0;c<4;c++){const w=sw.getComponent(i,c),b=bn[si.getComponent(i,c)];if(w>0&&b>=0)r[i*4+b]+=w}
  g.setAttribute('aReg',new THREE.BufferAttribute(r,4))});
 // 모델 키(머리 꼭대기) — 기존 인물(도형) 키 1.78 에 맞춤
 const bb=new THREE.Box3().setFromObject(root);s.k=1.78/(bb.max.y-bb.min.y)}
/* ---------- 재질: 피부 텍스처 + 영역별 옷 색 + 조끼 반사띠 ---------- */
function mkMat(tex,c){const m=new THREE.MeshStandardMaterial({map:tex,roughness:.78,metalness:0});
 m.userData.u={uShirt:{value:c.shirt},uVest:{value:c.vest},uPants:{value:c.pants},uBoot:{value:new THREE.Color(0x15171a)},uRefl:{value:new THREE.Color(0xd9dde2)}};
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,m.userData.u);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aReg;varying vec4 vReg;varying vec3 vBind;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvReg=aReg;vBind=position;\n// 옷 두께: 몸에 딱 붙지 않게 영역별로 살짝 부풀림(셔츠·조끼·바지·작업화)\ntransformed+=normal*dot(clamp(aReg,0.,1.),vec4(.012,.03,.018,.016));');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uShirt,uVest,uPants,uBoot,uRefl;varying vec4 vReg;varying vec3 vBind;')
   .replace('#include <map_fragment>',`#include <map_fragment>
   {vec3 t=diffuseColor.rgb;float l=dot(t,vec3(.3,.59,.11));float sh_=clamp(.82+.5*(l-.45),.7,1.05);
    float y=vBind.y,ax=abs(vBind.x);
    // 조끼 반사띠: 가슴·배 두 줄 + 앞면 세로 두 줄
    float band=step(abs(y-1.13),.022)+step(abs(y-1.23),.022)+step(abs(ax-.095),.016)*step(1.24,y)*step(y,1.44)*step(0.,vBind.z);
    vec3 vest=mix(uVest,uRefl,clamp(band,0.,1.));
    vec3 c=t;
    c=mix(c,uPants*sh_,smoothstep(.4,.6,vReg.z));
    c=mix(c,uShirt*sh_,smoothstep(.4,.6,vReg.x));
    c=mix(c,vest*sh_,smoothstep(.4,.6,vReg.y));
    c=mix(c,uBoot*sh_,smoothstep(.4,.6,vReg.w));
    diffuseColor.rgb=c;}`)};
 m.customProgramCacheKey=()=>'pplCloth';return m}
/* ---------- 인물 하나 바꾸기 ---------- */
const BMAP={pelvis:'body',spine_01:'tor',Head:'hd'};// + 팔/다리는 좌우 판별 후
const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_v=new THREE.Vector3(),_v2=new THREE.Vector3();
const colOf=o=>{let c=null;o&&o.traverse(m=>{if(!c&&m.isMesh&&m.material&&m.material.color)c=m.material.color.clone()});return c};
function keepGear(w,u){const keep=[];
 u.hd.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.parameters||{},t=o.geometry.type;
  if((t==='SphereGeometry'&&Math.abs(p.radius-.135)<1e-4)||(t==='CylinderGeometry'&&(Math.abs(p.radiusTop-.148)<1e-4||Math.abs(p.radiusTop-.055)<1e-4))||(t==='TorusGeometry'&&Math.abs(p.radius-.128)<1e-4))keep.push([o,'Head'])});
 if(u.pad)u.arms[0].el.children.forEach(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry'&&Math.abs((o.geometry.parameters||{}).width-.22)<1e-4)keep.push([o,'lowerarm',u.arms[0].s])});
 return keep}
function convert(w){const u=w.userData.p;if(!u||w.userData.ppl)return;
 const fem=Math.random()<.3,S_=fem?PE.src.female:PE.src.male;
 const skin=colOf(u.hd)||new THREE.Color(0xd09a72),dark=(skin.r*.3+skin.g*.59+skin.b*.11)<.3;
 const c={vest:colOf(u.tor)||new THREE.Color(0xf97316),shirt:colOf(u.arms[0].sh)||new THREE.Color(0x334155),pants:colOf(u.legs[0].hip)||new THREE.Color(0x1f2a3a)};
 const K=new THREE.Group();K.name='pplModel';K.rotation.y=Math.PI;K.scale.setScalar(S_.k);
 const M=A.SkeletonUtils.clone(S_.g.scene);K.add(M);
 const mat=mkMat(S_.tex[dark?1:0],c),dkm=new THREE.MeshStandardMaterial({color:0x1a1410,roughness:.6});
 let sk=null;M.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;if(o.name===S_.body){o.material=mat;sk=o}else o.material=dkm}});
 if(!sk)return;
 // 원래 관절을 잠시 쉬는 자세로
 const J=[u.body,u.tor,u.hd,...u.arms.flatMap(a=>[a.sh,a.el]),...u.legs.flatMap(l=>[l.hip,l.kn,l.ft])],sv=J.map(j=>j.quaternion.clone()),by=u.body.position.y;
 J.forEach(j=>j.quaternion.identity());u.body.position.y=0;
 w.add(K);w.updateMatrixWorld(true);
 // 뼈 ↔ 관절 짝: 좌우는 실제 위치(w 공간 x)로
 const bones=sk.skeleton.bones,byN={};bones.forEach(b=>byN[b.name]=b);
 const wInv=_q2.copy(w.getWorldQuaternion(_q)).invert().clone();
 const wq=o=>wInv.clone().multiply(o.getWorldQuaternion(new THREE.Quaternion()));// w 공간 회전
 const wx=o=>w.worldToLocal(o.getWorldPosition(new THREE.Vector3())).x;
 const side=(nm)=>{const L=byN[nm+'_l'],R=byN[nm+'_r'];return[[L,Math.sign(wx(L))],[R,Math.sign(wx(R))]]};
 const map=new Map();// bone → {j:관절, A:정렬된 쉬는 자세(w 공간)}
 for(const [bn,jn] of Object.entries(BMAP))if(byN[bn])map.set(byN[bn],{j:u[jn]});
 for(const nm of ['thigh','calf','foot'])for(const [b,s] of side(nm)){const L=u.legs.find(l=>l.s===s);if(b&&L)map.set(b,{j:nm==='thigh'?L.hip:nm==='calf'?L.kn:L.ft})}
 const arm={};for(const nm of ['upperarm','lowerarm'])for(const [b,s] of side(nm)){const R=u.arms.find(a=>a.s===s);if(b&&R){map.set(b,{j:nm==='upperarm'?R.sh:R.el,arm:s});(arm[s]=arm[s]||{})[nm]=b}}
 for(const [b,e] of map)e.A=wq(b);
 // T자세 팔 → 아래로 내린 자세(살짝 바깥·뒤로)
 for(const s of [-1,1]){const a=arm[s];if(!a||!a.upperarm)continue;const hand=byN[a.upperarm.name.replace('upperarm','hand')];
  const p0=w.worldToLocal(a.upperarm.getWorldPosition(new THREE.Vector3())),p1=w.worldToLocal(hand.getWorldPosition(new THREE.Vector3()));
  const qa=new THREE.Quaternion().setFromUnitVectors(p1.sub(p0).normalize(),new THREE.Vector3(s*.16,-1,.04).normalize());
  for(const b of [a.upperarm,a.lowerarm])if(b&&map.has(b))map.get(b).A.premultiply(qa)}
 // 뼈 순서(부모 먼저)와 비대상 뼈의 쉬는 회전
 const order=[];sk.skeleton.bones[0].parent.updateMatrixWorld(true);
 const top=bones.find(b=>!b.parent||!b.parent.isBone);const topP=wq(top.parent);
 top.traverse(b=>{if(b.isBone)order.push({b,rest:b.quaternion.clone(),m:map.get(b)||null})});
 const W=new Map();
 const st={K,sk,order,topP,top,u,W,dq:{}};
 w.userData.ppl=st;sync(w);K.updateMatrixWorld(true);
 // 장비(안전모·귀마개·태블릿)를 새 뼈에 옮겨 붙임
 for(const [o,bn,s] of keepGear(w,u)){let b=byN[bn];if(bn==='lowerarm'){const a=arm[s];b=a&&a.lowerarm}if(b){if(bn==='Head')o.position.y-=.022;/* 새 머리 모양에 맞춰 살짝 내림 */b.attach(o);o.userData.pplGear=1}}
 // 도형 몸 숨김
 w.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&!o.userData.pplGear&&!isIn(o,K))o.visible=false});
 J.forEach((j,i)=>j.quaternion.copy(sv[i]));u.body.position.y=by;
 PE.n++}
const isIn=(o,K)=>{for(let p=o;p;p=p.parent)if(p===K)return true;return false};
/* ---------- 매 프레임: 관절 회전 → 뼈 ---------- */
const Dm=new Map();
function sync(w){const st=w.userData.ppl,u=st.u,D=st.dq;
 // 관절의 w 공간 회전(지역 회전 누적)
 const b=D.body||(D.body=new THREE.Quaternion());b.copy(u.body.quaternion);
 const t=D.tor||(D.tor=new THREE.Quaternion());t.copy(b).multiply(u.tor.quaternion);
 const h=D.hd||(D.hd=new THREE.Quaternion());h.copy(t).multiply(u.hd.quaternion);
 const jq=new Map([[u.body,b],[u.tor,t],[u.hd,h]]);
 u.arms.forEach((a,i)=>{const s=D['s'+i]||(D['s'+i]=new THREE.Quaternion()),e=D['e'+i]||(D['e'+i]=new THREE.Quaternion());s.copy(t).multiply(a.sh.quaternion);e.copy(s).multiply(a.el.quaternion);jq.set(a.sh,s);jq.set(a.el,e)});
 u.legs.forEach((l,i)=>{const p=D['h'+i]||(D['h'+i]=new THREE.Quaternion()),k=D['k'+i]||(D['k'+i]=new THREE.Quaternion()),f=D['f'+i]||(D['f'+i]=new THREE.Quaternion());p.copy(b).multiply(l.hip.quaternion);k.copy(p).multiply(l.kn.quaternion);f.copy(k).multiply(l.ft.quaternion);jq.set(l.hip,p);jq.set(l.kn,k);jq.set(l.ft,f)});
 const W=st.W;
 for(const o of st.order){const pW=o.b===st.top?st.topP:W.get(o.b.parent);let cur=W.get(o.b)||new THREE.Quaternion();
  if(o.m){cur.copy(jq.get(o.m.j)).multiply(o.m.A);o.b.quaternion.copy(_q.copy(pW).invert().multiply(cur))}
  else{o.b.quaternion.copy(o.rest);cur.copy(pW).multiply(o.rest)}
  W.set(o.b,cur)}
 st.K.position.y=u.body.position.y}
/* ---------- 연결: 새로 생기는 인물도 바꾸고, pplTick 뒤에 뼈 맞춤 ---------- */
function scan(){if(!PE.ready)return;for(const w of PPL)if(!w.userData.ppl)try{convert(w)}catch(e){PE.fail++;console.warn('[people] 변환 실패',e);w.userData.ppl=0}}
const _tick=window.pplTick;
window.pplTick=function(dt){_tick(dt);if(!PE.ready)return;if(PPL.length!==PE.seen){PE.seen=PPL.length;scan()}
 for(const w of PPL){const st=w.userData.ppl;if(st&&w.visible)try{sync(w)}catch(e){}}};
PE._sync=sync;// 디버그/시험용
console.info('[people] CC0 인체 모델 모듈');
})();

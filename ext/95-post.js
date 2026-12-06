/* ===== 화면 후처리: HDR 렌더 → 빛 번짐(Bloom) → 톤 매핑(ACES, 기존 노출값 그대로) → 안티에일리어싱(데스크톱 SMAA / 모바일 FXAA) =====
 - 장면(S)을 화면에 그리는 R.render 호출만 가로채 합성기로 보낸다. 레이더·지도처럼 렌더 타깃에 그리는 호출은 그대로.
 - 데스크톱은 합성 버퍼에도 MSAA 4x 를 써서 기존 안티에일리어싱·나무 알파 커버리지를 유지하고, SMAA 로 셰이더 계단을 한 번 더 정리.
 - Bloom 문턱값은 낮/밤에 따라 바뀜(낮엔 햇빛 반사·강한 하이라이트만, 밤엔 조명등).
 - ?nopost 또는 POST.set(false) 로 끄면 예전 경로(직접 렌더)로 돌아감. 설정은 localStorage sim_post. */
(function(){
const A=THREE.addons;if(!A||!A.EffectComposer)return;
const MOB=matchMedia('(pointer:coarse)').matches;
let on=!/[?&]nopost/.test(location.search);try{const v=localStorage.getItem('sim_post');if(v==='0')on=false}catch(e){}
let hi=false;try{hi=localStorage.getItem('sim_hipost')==='1'}catch(e){}if(/[?&]hipost/.test(location.search))hi=true;
const P=window.POST={on,hi,bloom:null,aa:null,comp:null,fail:0};
// 기본(가벼움): 빛 번짐을 절반 해상도에서 계산(흐림 반경은 화면 기준 그대로 맞춤), 데스크톱 SMAA 생략(MSAA 4x 는 유지).
// 고사양 모드: 예전 그대로(빛 번짐 원래 해상도 + SMAA).
function lite(b){const os=b.setSize.bind(b);const K=[3,5,7,9,11];
 b.separableBlurMaterials.forEach((m,i)=>{m.dispose();b.separableBlurMaterials[i]=b._getSeparableBlurMaterial(K[i])});
 b.setSize=(w,h)=>os(Math.max(2,Math.round(w/2)),Math.max(2,Math.round(h/2)))}
const sz=new THREE.Vector2();
function make(){R.getDrawingBufferSize(sz);
 const rt=new THREE.WebGLRenderTarget(sz.x,sz.y,{type:THREE.HalfFloatType,samples:MOB?0:4,colorSpace:THREE.LinearSRGBColorSpace});
 const c=new A.EffectComposer(R,rt);c.setPixelRatio(1);c.setSize(sz.x,sz.y);
 const rp=new A.RenderPass(S,C);c.addPass(rp);
 const b=new A.UnrealBloomPass(new THREE.Vector2(sz.x/2,sz.y/2),.32,.45,1.6);if(!P.hi)lite(b);c.addPass(b);
 c.addPass(new A.OutputPass());
 const aa=MOB?new A.FXAAPass():P.hi?new A.SMAAPass():null;if(aa)c.addPass(aa);
 c.setSize(sz.x,sz.y);
 P.comp=c;P.rp=rp;P.bloom=b;P.aa=aa;P.w=sz.x;P.h=sz.y}
const _render=R.render.bind(R);
let busy=false;
R.render=function(scene,cam){
 if(!P.on||busy||scene!==S||R.getRenderTarget()!==null||R.xr&&R.xr.isPresenting)return _render(scene,cam);
 try{busy=true;if(!P.comp)make();R.getDrawingBufferSize(sz);if(sz.x!==P.w||sz.y!==P.h){P.comp.setSize(sz.x,sz.y);P.bloom.resolution.set(sz.x/2,sz.y/2);P.w=sz.x;P.h=sz.y}
  P.rp.camera=cam;P.rp.scene=scene;
  const ni=typeof NI==='number'?NI:0;P.bloom.threshold=2.6+(.95-2.6)*ni;P.bloom.strength=.12+.26*ni;
  P.comp.render()}
 catch(e){P.fail++;console.warn('[post] 실패 → 직접 렌더',e);P.on=false;_render(scene,cam)}
 finally{busy=false}};
P.set=v=>{P.on=!!v;try{localStorage.setItem('sim_post',v?'1':'0')}catch(e){}};
P.setHi=v=>{P.hi=!!v;try{localStorage.setItem('sim_hipost',v?'1':'0')}catch(e){}if(P.comp){P.comp.dispose&&P.comp.dispose();P.comp=null}};
// 시작 메뉴: 그래픽 설정 아래에 '고사양 모드'
(function ui(){const g=document.getElementById('mGfx');if(!g){if(document.readyState!=='complete')addEventListener('load',ui,{once:true});return}
 const lb=g.closest('label');if(!lb||document.getElementById('mHi'))return;
 const L=document.createElement('label');L.innerHTML='고사양 모드 (빛 번짐·계단 정리 최고 품질)<select id="mHi"><option value="0">끄기</option><option value="1">켜기</option></select><small id="mHiN" style="display:block;opacity:.7;font-size:11px;font-weight:400;margin-top:3px;line-height:1.35"></small>';
 lb.after(L);const sl=L.querySelector('select'),n=L.querySelector('small');sl.value=P.hi?'1':'0';
 const note=()=>{n.textContent=sl.value==='1'?'최소: Apple M4(iPad 포함) / RTX 3050급 · 권장: 각 기기의 Pro·Max 칩 (M4 Pro·Max 등) / RTX 4070급 이상':'최소 사양: Apple M1·A15 / 인텔 Iris Xe·라데온 680M 이상 (그래픽 낮음, 30fps 기준)'};note();
 sl.onchange=()=>{P.setHi(sl.value==='1');note()}})();
// 컨텍스트 손실 후 복구 시 버퍼 다시 만들기
R.domElement.addEventListener('webglcontextrestored',()=>{if(P.comp){P.comp.dispose&&P.comp.dispose();P.comp=null}});
console.info('[post] '+(P.on?'ON':'OFF')+(MOB?' (FXAA)':' (MSAA4+SMAA)'));
})();

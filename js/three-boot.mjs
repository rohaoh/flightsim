/* ===== three.js 최신(r187) 부트 + r128 호환 층 =====
 - three 는 r160 부터 전역(UMD) 빌드가 없어 ES 모듈로만 제공 → 여기서 불러와 window.THREE 로 노출한 뒤
   index.html 의 <script type="text/x-later" data-src> 자리표시자를 문서 순서대로 일반 스크립트로 실행한다(전역 변수 공유 유지).
 - 호환: texture.encoding / renderer.outputEncoding / physicallyCorrectLights 를 새 colorSpace API 로 연결,
   PointLight·SpotLight decay 기본값을 r128 과 같은 1 로 유지, 색 관리(ColorManagement)는 r128 과 같은 결과가 나오게 끔. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {SMAAPass} from 'three/addons/postprocessing/SMAAPass.js';
import {FXAAPass} from 'three/addons/postprocessing/FXAAPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
const THREE=Object.assign({},T);
// 일반 스크립트(js/ext)에서 쓰는 애드온
THREE.addons={GLTFLoader,KTX2Loader,EffectComposer,RenderPass,UnrealBloomPass,SMAAPass,FXAAPass,OutputPass,SkeletonUtils};
T.ColorManagement.enabled=false; // r128 과 동일한 색(16진 색을 그대로 선형 값으로 사용)
THREE.sRGBEncoding=3001;THREE.LinearEncoding=3000;
const def=(proto,k,get,set)=>Object.defineProperty(proto,k,{get,set,configurable:true});
def(T.Texture.prototype,'encoding',function(){return this.colorSpace===T.SRGBColorSpace?3001:3000},function(v){this.colorSpace=v===3001?T.SRGBColorSpace:T.NoColorSpace});
def(T.WebGLRenderer.prototype,'outputEncoding',function(){return this.outputColorSpace===T.SRGBColorSpace?3001:3000},function(v){this.outputColorSpace=v===3001?T.SRGBColorSpace:T.LinearSRGBColorSpace});
def(T.WebGLRenderer.prototype,'physicallyCorrectLights',function(){return true},function(){});
class PointLight extends T.PointLight{constructor(c,i,d=0,decay=1){super(c,i,d,decay)}}
class SpotLight extends T.SpotLight{constructor(c,i,d=0,a,p,decay=1){super(c,i,d,a,p,decay)}}
THREE.PointLight=PointLight;THREE.SpotLight=SpotLight;
// 캔버스 텍스처 등록부: 만든 위치(파일:줄:열#순번)로 식별 → js/ext/78-texktx.js 가 미리 구운 KTX2 로 바꿔 끼움
const TEXREG=window.TEXREG=[],_site=new Map();
class CanvasTexture extends T.CanvasTexture{constructor(...a){super(...a);try{const L=new Error().stack.split('\n');let s='';for(const l of L){const m=l.match(/\/(js\/[^?:)\s]+\.js)(?:\?[^:)\s]*)?:(\d+):(\d+)/);if(m&&!/three-boot|vendor/.test(m[1])){s=m[1]+':'+m[2]+':'+m[3];break}}
 const n=_site.get(s)||0;_site.set(s,n+1);this.userData.tk=s+'#'+n;TEXREG.push(this)}catch(e){}}}
THREE.CanvasTexture=CanvasTexture;
// KTX2 로더 공용(렌더러 R 이 생긴 뒤 처음 부를 때 만듦)
let _ktx=null;window.getKTX2=()=>_ktx||(_ktx=new KTX2Loader().setTranscoderPath('js/vendor/three/addons/libs/basis/').detectSupport(R));
THREE.REVISION_COMPAT='r128-shim';
window.THREE=THREE;window.THREE_NS=T;

// WebGL 확인 (기존 인라인 검사 이전)
try{const c=document.createElement('canvas');if(!c.getContext('webgl2'))window.showErr&&showErr('이 화면에서는 WebGL 2 를 쓸 수 없어요. 최신 Chrome/Safari/Edge 에서 열고 하드웨어 가속을 켜 보세요.')}catch(e){}

// 자리표시자 스크립트를 순서대로 실행
// 캐시 무효화: 배포 때마다 BUILD 를 올리면 브라우저/CDN 이 옛 스크립트를 쓰지 않음(로컬 개발은 매번 새로)
const BUILD='2026-12-10m',VER=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?Date.now():BUILD;
const list=[...document.querySelectorAll('script[type="text/x-later"]')];
// 네트워크 순간 오류(모바일 데이터·와이파이 전환·CDN 일시 오류) 대비: 실패하면 잠시 뒤 최대 3번 다시 받음
const loadOne=(src,n)=>new Promise((res)=>{const s=document.createElement('script');s.src=src+'?v='+VER+(n?'&r='+n:'');s.async=false;s.onload=()=>res(s);s.onerror=()=>{s.remove();res(null)};document.head.appendChild(s)});
// 첫 로딩 빠르게: 스크립트를 한 개씩 순서대로 받으면 요청 수만큼 왕복 지연이 쌓인다. 미리 전부 동시에 받아 두고(preload), 실행은 아래처럼 순서를 지킨다.
for(const ph of list){try{const l=document.createElement('link');l.rel='preload';l.as='script';l.href=ph.dataset.src+'?v='+VER;document.head.appendChild(l)}catch(e){}}
for(const ph of list){const src=ph.dataset.src;let ok=null;for(let n=0;n<4&&!ok;n++){if(n)await new Promise(r=>setTimeout(r,[0,400,1200,2500][n]));ok=await loadOne(src,n)}
 if(ok)ph.remove();else{ph.remove();let why='';
  try{const r=await fetch(src+'?v='+VER+'&c=1',{cache:'no-store'});why=r.ok?' — 파일은 받을 수 있는데 실행이 막혔어요. 광고 차단기·보안 확장 프로그램이나 학교/회사 필터가 이 사이트에서 스크립트를 막는지 확인하세요 (이 사이트에서 끄거나 시크릿 창으로 열어 보세요)':' — 서버가 파일을 못 찾았어요(HTTP '+r.status+'). 잠시 뒤 새로고침(캐시 비우기)해 보세요'}
  catch(e){why=' — 이 파일 요청이 브라우저에서 막혔어요(광고 차단기·보안 확장 프로그램 또는 네트워크 문제 가능). 이 사이트에서 차단기를 끄고 새로고침하세요'}
  window.showErr&&showErr('스크립트 로드 실패: '+src+why)}}
window.dispatchEvent(new Event('sim-ready'));

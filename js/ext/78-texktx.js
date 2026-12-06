/* ===== 텍스처 KTX2(Basis) 압축 =====
 이 시뮬레이터의 텍스처는 전부 실행 중 캔버스로 그려진다(파일 없음). 그대로면 RGBA 8비트(픽셀당 4바이트)로 GPU 에 올라간다.
 - 미리 구운 KTX2(assets/tex/*.ktx2)가 있으면 같은 텍스처 객체를 그 자리에서 압축 텍스처로 바꾼다(GPU 가 지원하는 BC7/ASTC/ETC2 로 변환, 대략 픽셀당 1바이트).
   재질 참조는 그대로라 기존 코드 수정 없음. 만든 위치(파일:줄:열#순번)+크기+내용 지문(16x16)이 모두 맞을 때만 바꾼다.
 - 게임 코드가 나중에 그 캔버스를 다시 그려 needsUpdate 하면 즉시 원래 캔버스 텍스처로 되돌린다(계기판처럼 바뀌는 텍스처는 애초에 굽지 않음).
 - 굽기(개발용): 로컬에서 TEXKTX.bake() → 바뀌지 않는 텍스처를 PNG 로 보내고, tools 의 texenc 로 KTX2 생성.
 ?notexktx 로 끄기. */
(function(){
if(/[?&]notexktx/.test(location.search)||!window.TEXREG)return;
const K=window.TEXKTX={swapped:0,reverted:0,skipped:0,miss:0,bytesRaw:0,ready:false};
function fp(img){try{const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');g.drawImage(img,0,0,16,16);return Array.from(g.getImageData(0,0,16,16).data)}catch(e){return null}}
function fpOK(a,b){if(!a||!b||a.length!==b.length)return false;let s=0,m=0;for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);s+=d;if(d>m)m=d}return s/a.length<=3&&m<=28}
const isCanvas=t=>t&&t.image&&(t.image instanceof HTMLCanvasElement||(typeof OffscreenCanvas!=='undefined'&&t.image instanceof OffscreenCanvas));
/* ---------- 런타임 교체 ---------- */
let MAN=null;const done=new WeakSet();
function swap(t,ct){// ct: KTX2Loader 결과 CompressedTexture
 const keep={image:t.image,flipY:t.flipY,generateMipmaps:t.generateMipmaps,format:t.format,type:t.type,premultiplyAlpha:t.premultiplyAlpha,unpackAlignment:t.unpackAlignment,minFilter:t.minFilter};
 t.dispose();// 같은 GL 텍스처에 다른 형식을 올릴 수 없으므로 먼저 해제
 t.isCompressedTexture=true;t.mipmaps=ct.mipmaps;t.format=ct.format;t.type=ct.type;t.flipY=false;t.generateMipmaps=false;t.premultiplyAlpha=false;
 if(ct.mipmaps.length<2&&(t.minFilter===THREE.LinearMipmapLinearFilter||t.minFilter===THREE.LinearMipmapNearestFilter))t.minFilter=THREE.LinearFilter;
 t.image={width:ct.image.width,height:ct.image.height};t.userData.ktxKeep=keep;
 // needsUpdate 가로채기: 게임이 캔버스를 다시 그리면 원상 복구
 Object.defineProperty(t,'needsUpdate',{configurable:true,set(v){if(!v)return;revert(t);this.version++}});
 t.version++;K.swapped++;K.bytesRaw+=keep.image.width*keep.image.height*4}
function revert(t){const k=t.userData.ktxKeep;if(!k)return;delete t.needsUpdate;t.dispose();t.isCompressedTexture=false;t.mipmaps=[];Object.assign(t,k);delete t.userData.ktxKeep;K.reverted++}
async function apply(){if(!MAN)return;const L=getKTX2(),jobs=[];
 for(const t of TEXREG){if(done.has(t))continue;const k=t.userData.tk,e=MAN.t[k];if(!e){continue}
  if(!isCanvas(t)||t.image.width!==e.w||t.image.height!==e.h){done.add(t);K.skipped++;continue}
  // 아직 그리는 중일 수 있어 1.5초 이상 안 바뀐 것만
  const v=t.version,now=performance.now();if(!t.userData.kv||t.userData.kv[0]!==v){t.userData.kv=[v,now];continue}if(now-t.userData.kv[1]<1500)continue;
  done.add(t);if(!fpOK(fp(t.image),e.fp)){K.skipped++;continue}
  jobs.push(L.loadAsync('assets/tex/'+e.f).then(ct=>{if(t.version===v)swap(t,ct)}).catch(()=>{K.miss++}))}
 await Promise.all(jobs)}
fetch('assets/tex/manifest.json').then(r=>r.ok?r.json():null).then(m=>{if(!m)return;MAN=m;K.ready=true;
 let busy=false;setInterval(()=>{if(busy)return;busy=true;apply().finally(()=>busy=false)},2000)}).catch(()=>{});
/* ---------- 굽기(개발용, 로컬 bake 서버 필요) ---------- */
K.bake=async(url='http://127.0.0.1:8799/save?f=texsrc/',wait=6000)=>{// 원시 RGBA 로 보냄(PNG 인코딩은 느림) → tools/texenc.mjs 가 manifest_rgba.json 을 읽어 KTX2 생성
 const v0=new Map(TEXREG.map(t=>[t,t.version]));await new Promise(r=>setTimeout(r,wait));const man={v:1,t:{}},seen=new Set();
 for(const t of TEXREG){if(t.userData.ktxKeep||!isCanvas(t)||t.version!==v0.get(t)||t.image.width<4||t.image.height<4)continue;const k=t.userData.tk;if(!k)continue;
  const c=t.image,cc=document.createElement('canvas');cc.width=c.width;cc.height=c.height;const g=cc.getContext('2d');g.drawImage(c,0,0);const d=g.getImageData(0,0,c.width,c.height).data;
  const h=[...new Uint8Array(await crypto.subtle.digest('SHA-1',d))].slice(0,8).map(b=>b.toString(16).padStart(2,'0')).join('');
  if(!seen.has(h)){seen.add(h);fetch(url+h+'_'+c.width+'x'+c.height+'.rgba',{method:'POST',mode:'no-cors',body:d})}
  man.t[k]={f:h+'.ktx2',w:c.width,h:c.height,fp:fp(c),srgb:t.colorSpace===THREE.SRGBColorSpace?1:0,flipY:t.flipY?1:0}}
 await fetch(url+'manifest_rgba.json',{method:'POST',mode:'no-cors',body:JSON.stringify(man)});return{files:seen.size,entries:Object.keys(man.t).length}};
})();

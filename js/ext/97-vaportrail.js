/* ===== 비행운 (높은 고도에서 엔진 뒤로 생기는 흰 구름 띠) =====
 고도 7500m 이상에서 엔진을 켠 채 날면 엔진마다 뒤로 부드러운 흰 띠가 남고, 시간이 지나면서 퍼지며 옅어져 사라진다(약 40초).
 - 기존 장면은 건드리지 않음: 자체 인스턴스 사각형(빌보드) 한 묶음, 그리기 호출 1번. 해상도와 무관(월드 크기 기준).
 - 색은 해의 색·밝기(sunL)를 따라가 밤에는 어둡고 노을에는 붉게 물든다.
 - 새 비행 시작·순간이동(2km 이상 점프)이면 띠를 지움. `?novaportrail` 로 끈다. */
(function(){'use strict';
if(/[?&]novaportrail/.test(location.search)||typeof THREE==='undefined'||typeof S==='undefined'||typeof step!=='function'||typeof engO==='undefined'||typeof sunL==='undefined')return;
const N=4096,ALT0=7500,GAP=10,LIFE=40;
const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2);
g.index=q.index;g.setAttribute('position',q.getAttribute('position'));
const iPos=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3),iM=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2);
for(let i=0;i<N;i++)iM.array[i*2]=-1e6;
iPos.setUsage(THREE.DynamicDrawUsage);iM.setUsage(THREE.DynamicDrawUsage);
g.setAttribute('iPos',iPos);g.setAttribute('iM',iM);g.instanceCount=N;
const U={uTime:{value:0},uCol:{value:new THREE.Color(1,1,1)}};
const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,fog:false,
 vertexShader:'attribute vec3 iPos;attribute vec2 iM;uniform float uTime;varying vec2 vUv;varying float vA;void main(){float age=uTime-iM.x;float k=clamp(age/'+LIFE.toFixed(1)+',0.,1.);float fade=smoothstep(0.,2.5,age)*(1.-k)*(1.-k);vA=(age<0.||age>'+LIFE.toFixed(1)+')?0.:fade*iM.y*.26;float size=4.5+age*.9;vec4 mv=modelViewMatrix*vec4(iPos,1.);mv.xy+=position.xy*size;gl_Position=projectionMatrix*mv;vUv=position.xy;}',
 fragmentShader:'uniform vec3 uCol;varying vec2 vUv;varying float vA;void main(){float a=vA*smoothstep(1.,.05,length(vUv));if(a<.002)discard;gl_FragColor=vec4(uCol,a);}'});
const mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=4;mesh.visible=false;S.add(mesh);
let head=0,pst=null,lastP=[],pPos=new THREE.Vector3(),tmp=new THREE.Vector3(),any=0;
function clear(){for(let i=0;i<N;i++)iM.array[i*2]=-1e6;iM.needsUpdate=true;lastP=[];head=0;any=0;mesh.visible=false}
function put(x,y,z,t,a){const i=head++%N;iPos.array[i*3]=x+(Math.random()-.5)*.6;iPos.array[i*3+1]=y+(Math.random()-.5)*.6;iPos.array[i*3+2]=z+(Math.random()-.5)*.6;iM.array[i*2]=t;iM.array[i*2+1]=a}
const s0=step;
window.step=step=function(dt){
 s0(dt);
 try{
  if(!st||st.dead){if(any)clear();return}
  if(pst!==st){pst=st;clear()}
  const p=P.position,now=performance.now()/1000;
  if(pPos.distanceToSquared(p)>4e6)clear();pPos.copy(p);
  U.uTime.value=now;
  let ch=0;
  if(st.air&&p.y>=ALT0&&engO.length){
   const a=Math.min(1,(p.y-ALT0)/1500);
   engO.forEach((e,k)=>{if(!e.g||e.dead||e.prop||k>3)return;const b=e.bank|0;if(st.cut&&st.cut[b]||(st.n1&&st.n1[b]<.35))return;
    tmp.set(0,0,2.6*(e.es&&e.es.sc||1));e.g.localToWorld(tmp);
    const lp=lastP[k];if(!lp){lastP[k]=tmp.clone();return}
    const d=lp.distanceTo(tmp);if(d<GAP)return;
    const n=Math.min(6,Math.floor(d/GAP));for(let j=1;j<=n;j++){const u=j/n;put(lp.x+(tmp.x-lp.x)*u,lp.y+(tmp.y-lp.y)*u,lp.z+(tmp.z-lp.z)*u,now-(1-u)*dt,a)}
    lp.copy(tmp);ch=1;any=1});
  }else lastP.length=0;
  if(ch){iPos.needsUpdate=true;iM.needsUpdate=true}
  if(any){mesh.visible=true;
   const b=Math.max(.08,Math.min(1,sunL.intensity/2.15));U.uCol.value.copy(sunL.color).lerp(new THREE.Color(1,1,1),.5).multiplyScalar(b);
   if(now-lastClean>5){lastClean=now;let live=0;for(let i=0;i<N;i++)if(now-iM.array[i*2]<LIFE)live++;if(!live)clear()}}
 }catch(e){}
};
let lastClean=0;
})();

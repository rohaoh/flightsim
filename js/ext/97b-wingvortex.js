/* ===== 날개 끝 와류 (고하중·저속 플랩 상태에서 날개 끝에 생기는 가는 흰 응결 띠) =====
 하중계수 1.6G 이상이거나, 플랩을 내린 저속(220kt 이하) 접근·이륙·선회 중에 날개 끝에서 가늘고 짧은 응결 띠가 뒤로 남는다. 약 6초에 걸쳐 퍼지며 사라진다.
 - 비행운(97-vaportrail)과 같은 방식의 인스턴스 사각형 한 묶음(그리기 호출 1번). 날개 끝 위치는 날개 그룹의 경계 상자에서 한 번 구해 기체 좌표로 저장한다.
 - 날개가 파괴되면 해당 쪽은 나오지 않는다. 새 비행 시작·순간이동이면 지운다. `?nowingvortex` 로 끈다. */
(function(){'use strict';
if(/[?&]nowingvortex/.test(location.search)||typeof THREE==='undefined'||typeof S==='undefined'||typeof step!=='function'||typeof wingG==='undefined'||typeof sunL==='undefined')return;
const N=1536,GAP=3,LIFE=6;
const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2);
g.index=q.index;g.setAttribute('position',q.getAttribute('position'));
const iPos=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3),iM=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2);
for(let i=0;i<N;i++)iM.array[i*2]=-1e6;
iPos.setUsage(THREE.DynamicDrawUsage);iM.setUsage(THREE.DynamicDrawUsage);
g.setAttribute('iPos',iPos);g.setAttribute('iM',iM);g.instanceCount=N;
const U={uTime:{value:0},uCol:{value:new THREE.Color(1,1,1)}};
const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,fog:false,
 vertexShader:'attribute vec3 iPos;attribute vec2 iM;uniform float uTime;varying vec2 vUv;varying float vA;void main(){float age=uTime-iM.x;float k=clamp(age/'+LIFE.toFixed(1)+',0.,1.);float fade=smoothstep(0.,2.5,age)*(1.-k)*(1.-k);vA=(age<0.||age>'+LIFE.toFixed(1)+')?0.:fade*iM.y*.34;float size=.35+age*.55;vec4 mv=modelViewMatrix*vec4(iPos,1.);mv.xy+=position.xy*size;gl_Position=projectionMatrix*mv;vUv=position.xy;}',
 fragmentShader:'uniform vec3 uCol;varying vec2 vUv;varying float vA;void main(){float a=vA*smoothstep(1.,.05,length(vUv));if(a<.002)discard;gl_FragColor=vec4(uCol,a);}'});
const mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=4;mesh.visible=false;S.add(mesh);
let tips=null,tipsFor=null,head=0,pst=null,lastP=[],pPos=new THREE.Vector3(),tmp=new THREE.Vector3(),any=0;
function clear(){for(let i=0;i<N;i++)iM.array[i*2]=-1e6;iM.needsUpdate=true;lastP=[];head=0;any=0;mesh.visible=false}
function put(x,y,z,t,a){const i=head++%N;iPos.array[i*3]=x+(Math.random()-.5)*.15;iPos.array[i*3+1]=y+(Math.random()-.5)*.15;iPos.array[i*3+2]=z+(Math.random()-.5)*.15;iM.array[i*2]=t;iM.array[i*2+1]=a}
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
  if(st.air&&wingG.length===2){
   if(!tips||tipsFor!==wingG[0]){tips=null;tipsFor=wingG[0];P.updateMatrixWorld(true);tips=[0,1].map(i=>{const bx=new THREE.Box3().setFromObject(wingG[i]);if(bx.isEmpty())return null;const c=bx.getCenter(new THREE.Vector3());c.x=i?bx.max.x:bx.min.x;return P.worldToLocal(c)})}
   const kt=(st.ias||0)*1.944,nz=(window.PHYS&&PHYS.nz)||1,fl=st.fp>.5&&kt<220&&kt>90;
   const a=Math.min(1,Math.max(0,(nz-1.4)/1.2,fl?.55*Math.min(1,(220-kt)/60):0));
   if(a>.05&&tips)for(let i=0;i<2;i++){if(!tips[i]||(st.wing&&!st.wing[i])){lastP[i]=null;continue}
    tmp.copy(tips[i]);P.localToWorld(tmp);
    const lp=lastP[i];if(!lp){lastP[i]=tmp.clone();continue}
    const d=lp.distanceTo(tmp);if(d<GAP)continue;
    const n=Math.min(8,Math.floor(d/GAP));for(let j=1;j<=n;j++){const u=j/n;put(lp.x+(tmp.x-lp.x)*u,lp.y+(tmp.y-lp.y)*u,lp.z+(tmp.z-lp.z)*u,now-(1-u)*dt,a)}
    lp.copy(tmp);ch=1;any=1}
   else lastP.length=0;
  }else lastP.length=0;
  if(ch){iPos.needsUpdate=true;iM.needsUpdate=true}
  if(any){mesh.visible=true;
   const b=Math.max(.08,Math.min(1,sunL.intensity/2.15));U.uCol.value.copy(sunL.color).lerp(new THREE.Color(1,1,1),.6).multiplyScalar(b);
   if(now-lastClean>3){lastClean=now;let live=0;for(let i=0;i<N;i++)if(now-iM.array[i*2]<LIFE)live++;if(!live)clear()}}
 }catch(e){}
};
let lastClean=0;
})();

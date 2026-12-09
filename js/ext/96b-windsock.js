/* ===== 바람자루 (공항마다 활주로 양끝 옆에 하나씩) =====
 주황·흰 줄무늬 천 자루가 실제 바람(WX.at: 바람 벡터)을 따라 돌고, 바람이 세면 수평으로 펴지고 약하면 늘어진다(15노트 이상이면 수평). 돌풍에 따라 가볍게 펄럭인다.
 - 기둥(정지)과 자루(움직임) 한 쌍이 공항 활주로 양 끝 옆 150m 안쪽에 선다. 카메라에서 6km 밖이면 숨겨 그리기 호출을 쓰지 않는다. 자루는 움직이므로 정적 배칭에서 제외.
 - 기존 활주로·건물은 건드리지 않는다. `?nowindsock` 로 끈다. */
(function(){'use strict';
if(/[?&]nowindsock/.test(location.search)||typeof THREE==='undefined'||typeof S==='undefined'||typeof RW==='undefined'||typeof step!=='function'||typeof terrain!=='function')return;
const NS=6,H=1.5,L=3.6;
const g=new THREE.CylinderGeometry(.22,.48,L,14,NS,true);
{const c=[],p=g.attributes.position,o=new THREE.Color(1,.42,.05),w=new THREE.Color(.96,.96,.94);
 for(let i=0;i<p.count;i++){const t=(p.getY(i)+L/2)/L,band=Math.min(NS-1,Math.floor((1-t)*NS+1e-4));const k=band%2?w:o;c.push(k.r,k.g,k.b)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(c,3))}
g.rotateX(Math.PI/2);g.translate(0,0,L/2); // 넓은 입구가 기둥 쪽, 좁은 끝이 바람 아래쪽(+z)
const sockM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,side:THREE.DoubleSide});
const poleG=new THREE.CylinderGeometry(.07,.11,9,8),poleM=new THREE.MeshStandardMaterial({color:0xe8e8e8,roughness:.6,metalness:.1});
const ringG=new THREE.TorusGeometry(.5,.035,6,16),ringM=new THREE.MeshStandardMaterial({color:0x9aa0a6,roughness:.5,metalness:.6});
const socks=[],W=new THREE.Vector3();
for(let i=0;i<RW.length;i++){const r=RW[i];if(!r||r.x==null)continue;
 for(const sz of[-1,1]){
  const x=r.x+(r.w||60)/2+38,z=r.z+sz*((r.len||3000)/2-150),y=Math.max(terrain(x,z),r.el||0);
  const root=new THREE.Group();root.position.set(x,y,z);
  const pole=new THREE.Mesh(poleG,poleM);pole.position.y=4.5;pole.castShadow=true;root.add(pole);
  const hub=new THREE.Group();hub.position.y=9;root.add(hub);
  const ring=new THREE.Mesh(ringG,ringM);ring.userData.noBatch=1;
  const sock=new THREE.Mesh(g,sockM);sock.userData.noBatch=1;sock.castShadow=true;sock.add(ring);hub.add(sock);
  root.visible=false;S.add(root);socks.push({root,hub,sock,ring,x,z,y,ph:Math.random()*6.28,yaw:0,dr:1.2})}}
const s0=step;let fr=0;
window.step=step=function(dt){
 s0(dt);
 try{
  if(typeof inMenu!=='undefined'&&inMenu)return;
  const cp=C.position,n=performance.now()/1000;fr++;
  for(const s of socks){
   const dx=cp.x-s.x,dz=cp.z-s.z,near=dx*dx+dz*dz<36e6;
   if(s.root.visible!==near)s.root.visible=near;
   if(!near)continue;
   let wx=0,wz=0,kt=0,gust=0;
   if(window.WX&&WX.at){const w=WX.at(s.x,s.y+9,s.z);wx=w.x||0;wz=w.z||0;gust=w.gust||0}
   const sp=Math.hypot(wx,wz);kt=sp*1.944;
   const fl=Math.sin(n*5+s.ph)*(.04+Math.min(.12,kt/150))+Math.sin(n*11.3+s.ph*2)*.02*(1+gust/10);
   if(sp>.4){let da=Math.atan2(wx,wz)-s.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));s.yaw+=da*Math.min(1,dt*2.5)}
   const tg=(1-Math.min(1,kt/14))*1.25;s.dr+=(tg-s.dr)*Math.min(1,dt*2);
   s.hub.rotation.y=s.yaw+fl*.6;s.sock.rotation.x=Math.max(0,s.dr+fl*.7);
  }
 }catch(e){}
};
})();

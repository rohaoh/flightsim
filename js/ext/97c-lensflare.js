/* ===== 렌즈 플레어 (태양을 향할 때 렌즈 안에서 생기는 반사광) =====
 태양이 화면 안(또는 가장자리 근처)에 있으면 태양-화면 중심 축을 따라 육각 조리개 반사·고리·옅은 색 반점이 생기고, 가로로 길게 뻗는 줄무늬와 따뜻한 빛 번짐이 겹친다.
 - 3D 장면과 별개인 반해상도 2D 캔버스를 화면 위에 'screen' 혼합으로 얹는다(장면 그리기 호출·셰이더 변화 없음). 태양을 안 보면 캔버스를 그리지 않는다.
 - 지형이 태양을 가리면(능선 뒤) 서서히 꺼지고, 흐림·비·눈·뇌우에서는 약해진다. 밤에는 태양 세기(sunL)를 따라 사라진다.
 - 조종석 시점의 기존 눈부심(GLE)은 그대로 두고 그 위에 플레어만 더한다.
 `?noflare` 로 끈다. */
(function(){'use strict';
if(/[?&]noflare/.test(location.search)||typeof THREE==='undefined'||typeof SUND==='undefined'||typeof sunL==='undefined'||typeof C==='undefined'||typeof P==='undefined')return;
const cv=document.createElement('canvas'),x=cv.getContext('2d');
cv.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:4;mix-blend-mode:screen;display:none';
document.body.appendChild(cv);
const V=new THREE.Vector3(),D=new THREE.Vector3(),SC=new THREE.Vector3();
let vis=0,occ=1,oT=1,fr=0,shown=false;
const GH=[[-.55,.10,[255,200,150],.10,6],[-.25,.05,[150,200,255],.14,6],[.30,.07,[255,170,120],.09,0],[.55,.13,[170,255,190],.07,6],[.95,.06,[190,170,255],.12,6],[1.5,.16,[255,215,160],.06,0],[1.9,.09,[160,210,255],.08,6]];
function terrOcc(){if(typeof terrain!=='function')return 1;const p=C.position;let o=1;for(const t of[1500,4000,9000,20000]){const y=p.y+SUND.y*t;if(terrain(p.x+SUND.x*t,p.z+SUND.z*t)>y)o=0}return o}
function wxK(){try{const k=window.WXP&&WXP.here().k;return k==='CLR'||k==null?1:k==='CLD'?.3:.12}catch(e){return 1}}
function ghost(cx,cy,r,col,a,sides){x.fillStyle='rgba('+col[0]+','+col[1]+','+col[2]+','+a+')';x.beginPath();
 if(sides){for(let i=0;i<sides;i++){const t=i/sides*6.2832+.5;x[i?'lineTo':'moveTo'](cx+Math.cos(t)*r,cy+Math.sin(t)*r)}x.closePath()}else x.arc(cx,cy,r,0,6.2832);x.fill()}
function loop(){requestAnimationFrame(loop);
 const m=typeof inMenu!=='undefined'&&inMenu;
 if(m||!st||st.dead){if(shown){cv.style.display='none';shown=false}return}
 fr++;
 if(fr%8===0)oT=terrOcc()*wxK();occ+=(oT-occ)*.08;
 C.getWorldDirection(D);const d=SUND.dot(D);
 const day=Math.min(1,sunL.intensity/1.6),tgt=d>.4&&SUND.y>.015?Math.min(1,(d-.4)/.35)*day*occ:0;
 vis+=(tgt-vis)*.18;
 if(vis<.015){if(shown){cv.style.display='none';shown=false}return}
 SC.copy(C.position).addScaledVector(SUND,1000).project(C);
 if(SC.z>1)return;
 const W=Math.max(2,innerWidth>>1),H=Math.max(2,innerHeight>>1);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 const sx=(SC.x*.5+.5)*W,sy=(-SC.y*.5+.5)*H,cx=W/2,cy=H/2,ed=Math.max(Math.abs(SC.x),Math.abs(SC.y)),edge=Math.max(0,Math.min(1,(1.35-ed)/.35));
 const a=vis*edge;
 if(a<.012){if(shown){cv.style.display='none';shown=false}return}
 if(!shown){cv.style.display='block';shown=true}
 x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);x.globalCompositeOperation='lighter';
 const R0=Math.min(W,H),warm=Math.max(.35,1-SUND.y*1.6); // 낮은 해일수록 붉게
 const col=[255,Math.round(240-70*warm),Math.round(215-120*warm)];
 // 태양 둘레 빛 번짐(조종석은 기존 눈부심이 있어 약하게)
 const gk=cm===1?.45:1,g=x.createRadialGradient(sx,sy,0,sx,sy,R0*.55);
 g.addColorStop(0,'rgba('+col[0]+','+col[1]+','+col[2]+','+.55*a*gk+')');g.addColorStop(.18,'rgba('+col[0]+','+col[1]+','+col[2]+','+.22*a*gk+')');g.addColorStop(1,'rgba('+col[0]+','+col[1]+','+col[2]+',0)');
 x.fillStyle=g;x.fillRect(0,0,W,H);
 // 가로 줄무늬(아나모픽)
 const sg=x.createLinearGradient(sx-R0*.9,0,sx+R0*.9,0);sg.addColorStop(0,'rgba(120,170,255,0)');sg.addColorStop(.5,'rgba(150,190,255,'+.30*a+')');sg.addColorStop(1,'rgba(120,170,255,0)');
 x.fillStyle=sg;x.fillRect(sx-R0*.9,sy-1.2,R0*1.8,2.4);
 // 축을 따라가는 반사(태양이 중심에서 멀수록 선명)
 const ax=cx-sx,ay=cy-sy;
 for(const q of GH){const gx=sx+ax*(1+q[0]),gy=sy+ay*(1+q[0]);ghost(gx,gy,q[1]*R0,q[2],q[3]*a,q[4])}
 // 고리
 x.lineWidth=Math.max(1,R0*.012);x.strokeStyle='rgba(255,190,140,'+.10*a+')';x.beginPath();x.arc(sx+ax*1.0,sy+ay*1.0,R0*.30,0,6.2832);x.stroke();
 x.globalCompositeOperation='source-over';
}
requestAnimationFrame(loop);
})();

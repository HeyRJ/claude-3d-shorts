import React, {useMemo, useEffect} from 'react';
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const sstep=(x)=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
const hash1=(i)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const BODY={s:[2.15,2.15,1.6],y:3.05,ez:1.42};   // variant B (final)
const wrapPi=(a)=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};

// 9 rounded rays of uneven length. `wave` swings the rays on Claude's right side (screen left, around angle PI).
function blobGeometry(phase,wave){
  let g=new THREE.IcosahedronGeometry(1,28); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g=mergeVertices(g,1e-4);
  const p=g.attributes.position; const v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    const th=Math.atan2(v.y,v.x); const rim=Math.pow(Math.max(0,1-v.z*v.z),0.85);
    const a=wrapPi(th-Math.PI); const bell=Math.exp(-(a/0.75)*(a/0.75));
    const n=9; const u=(th+Math.PI)/(2*Math.PI)*n+0.13*Math.sin(2*th+phase)+wave*0.55*bell; const k=Math.floor(u); const fr=u-k;
    const len=0.34+0.30*hash1(((k%n)+n)%n+1)+0.05*Math.sin(phase*1.7+k)+Math.abs(wave)*0.06*bell;
    const d=len*Math.pow(Math.sin(Math.PI*fr),1.6)-0.06;
    const sc=1+rim*d; p.setXYZ(i,v.x*sc,v.y*sc,v.z);
  }
  g.computeVertexNormals(); return g;
}
const easeOut=(t)=>1-Math.pow(1-t,3);

/* Claude. Props (all pure functions of `frame`):
   pos, size, yaw, tilt (forward lean, rad), color/emissive,
   hopAt/hopLen/hopH (+ from=[dx,dy,dz]: hops in from that offset and lands at hopAt+hopLen),
   hidden: before hopAt the blob is not drawn (used when `from` is set),
   waveFrom/waveTo (frames), shrugAt, leanIn (0..1) with leanDir (+1 = leans to screen left),
   blinkPeriod (0 = single blink at blinkAt), idle (slow sway amount). */
export function Blob({frame,pos=[0,0,60.5],size=1,yaw=Math.atan2(3.5,35),tilt=0.02,color='#e8702a',emissive='#4a1706',
  hopAt=69,hopLen=15,hopH=3.2,from=null,waveFrom=-1,waveTo=-1,shrugAt=-1000,leanIn=0,leanDir=1,blinkAt=46,blinkPeriod=0,blinkOffset=0,idle=0}){
  const B=BODY;
  const hopU=Math.min(1,Math.max(0,(frame-hopAt)/hopLen));
  const flying=frame>=hopAt&&frame<hopAt+hopLen;
  // wave
  let wave=0;
  if(waveFrom>=0&&frame>=waveFrom&&(waveTo<0||frame<waveTo)){
    const env=sstep((frame-waveFrom)/6)*(waveTo<0?1:sstep((waveTo-frame)/6));
    wave=Math.round(env*Math.sin((frame-waveFrom)*0.5)*40)/40;
  }
  const phase=Math.round(frame*0.06*50)/50;
  const geo=useMemo(()=>blobGeometry(phase,wave),[phase,wave]);
  useEffect(()=>()=>{geo.dispose();},[geo]);   // a new shape every frame: free the old one
  if(from&&frame<hopAt) return null;
  const breathe=Math.sin(frame*0.11);
  let ox=0,oy=0,oz=0;
  if(from&&hopU<1){const e=easeOut(hopU);ox=from[0]*(1-e);oy=from[1]*(1-e)+hopH*Math.sin(Math.PI*hopU);oz=from[2]*(1-e);}
  else if(!from&&hopU>0&&hopU<1){oy=hopH*Math.sin(Math.PI*hopU);}
  const land=from?Math.min(1,Math.max(0,(frame-hopAt-hopLen)/7)):(hopU>=0.9&&hopU<1?(hopU-0.9)*10:0);
  let sy=1+0.028*breathe, sxz=1-0.014*breathe;
  if(!from&&hopU>0&&hopU<0.18){const k=hopU/0.18; sy*=1-0.12*Math.sin(Math.PI*k);sxz*=1+0.07*Math.sin(Math.PI*k);}
  if(flying){sy*=1+0.08*Math.sin(Math.PI*hopU);}
  if(land>0&&land<1){sy*=1-0.1*Math.sin(Math.PI*land);sxz*=1+0.05*Math.sin(Math.PI*land);}
  // shrug: quick squash + widen
  let roll=0;
  const sk=(frame-shrugAt)/16;
  if(sk>=0&&sk<1){const e=Math.sin(Math.PI*Math.min(1,sk*1.25)); sy*=1-0.17*e; sxz*=1+0.13*e; roll=0.07*Math.sin(Math.PI*2*sk)*e; oy-=0.0;}
  const li=sstep(leanIn);
  const bf=blinkPeriod?((frame+blinkOffset)%blinkPeriod):frame-blinkAt;
  const blink=bf>=0&&bf<5?Math.max(0.08,Math.abs(bf-2)/2.4):1;
  const sway=idle*Math.sin(frame*0.045);
  const rx=tilt+0.16*li, rz=roll+leanDir*0.34*li+sway*0.025, ry=yaw+sway*0.1-leanDir*0.1*li;
  const sc=0.8*size*(1+0.05*li);
  return <group position={[pos[0]+ox,pos[1]+oy,pos[2]+oz]} rotation={[rx,ry,rz]}>
    <group scale={[sxz*sc,sy*sc,sxz*sc]}>
      <mesh geometry={geo} position={[0,B.y,0]} scale={B.s} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.8} emissive={emissive} emissiveIntensity={0.9}/>
      </mesh>
      {[-1,1].map(s=><group key={s}>
        <mesh position={[s*0.62,B.y+0.34,B.ez]} scale={[0.3,0.44*blink,0.2]} rotation={[-0.12,s*0.2,0]}>
          <sphereGeometry args={[1,24,18]}/><meshStandardMaterial color="#1d130e" roughness={0.3}/></mesh>
        <mesh position={[s*0.62-0.1,B.y+0.5,B.ez+0.17]} scale={[0.075,0.075*Math.min(1,blink*1.3),0.05]}>
          <sphereGeometry args={[1,12,10]}/><meshBasicMaterial color="#fff3df"/></mesh>
      </group>)}
    </group>
  </group>;
}

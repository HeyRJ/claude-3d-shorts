import React, {useMemo, useRef, useLayoutEffect} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useVideoConfig} from 'remotion';
import {Desk,Dust} from './Scene';
import {Blob} from './Blob';
import {robotTex} from './textures';
import {mulberry32,COLS} from './layout';
import {ScreenCard,SheetStack,Stopwatch,ChipCard} from './Props';
import {cue,cutF,endF,lineAt,sec,line,lerp,sstep,clamp01} from './common';

// ---------- camera per beat (always drifting, linear so it never freezes) ----------
const CAM={
  2:{pos:[7.5,6.0,27.5],tgt:[1.2,2.9,0],fov:38,d:0.03},
  3:{pos:[5.0,6.2,28],tgt:[1.2,2.9,0],fov:38,d:0.03},
  4:{pos:[8.5,5.6,27.5],tgt:[1.3,2.9,0],fov:38,d:0.03},
  5:{pos:[7,8.5,38],tgt:[1.8,3.0,-1],fov:40,d:0.03},
  6:{pos:[-3,4.8,25],tgt:[-1.0,2.3,0],fov:38,d:0.03},
  7:{pos:[-1,4.4,24],tgt:[-1.0,3.5,0],fov:38,d:0.07},
  9:{pos:[4.5,5.6,26],tgt:[-1,3.6,0],fov:38,d:0.03},
  10:{pos:[-3.5,5.8,26],tgt:[-1,3.6,0],fov:38,d:0.03},
};
export const CLAUDE_X=-1.0;
export function camB(f){
  const n=lineAt(f); const c=CAM[n]||CAM[2];
  const u=clamp01((f-cutF(n))/Math.max(1,endF(n)-cutF(n)));
  const pos=new THREE.Vector3(...c.pos), tgt=new THREE.Vector3(...c.tgt);
  const Z=n===5?0.8:0.87; pos.sub(tgt).multiplyScalar(Z).add(tgt);
  const d=c.d*u;
  pos.sub(tgt).multiplyScalar(1-d).add(tgt);
  const a=d*0.8*(n%2?1:-1), co=Math.cos(a), si=Math.sin(a);
  const rx=pos.x-tgt.x, rz=pos.z-tgt.z; pos.x=tgt.x+rx*co+rz*si; pos.z=tgt.z-rx*si+rz*co;
  return {pos,tgt,fov:c.fov};
}

function Rig({frame}){
  const {camera,gl}=useThree();
  const c=camB(frame);
  camera.position.copy(c.pos); camera.fov=c.fov; camera.near=0.3; camera.far=800;
  camera.up.set(0,1,0); camera.lookAt(c.tgt); camera.updateProjectionMatrix();
  gl.toneMappingExposure=1.22;
  return null;
}

// same lamp as the shot (same colour, intensity, soft shadows), brought close so shadows are crisp at this scale
function LampB(){
  const light=useMemo(()=>{
    const l=new THREE.SpotLight('#ffc58f',13.5,0,0.46,1.0,0);
    l.position.set(-15,36,13); l.target.position.set(1,0,-1);
    l.castShadow=true; l.shadow.mapSize.set(4096,4096); l.shadow.bias=-0.0004; l.shadow.normalBias=0.012; l.shadow.radius=3;
    l.shadow.camera.near=8; l.shadow.camera.far=120; return l;},[]);
  return <><primitive object={light}/><primitive object={light.target}/></>;
}

// soft, dim row of robots far behind: blurred copies of the robot texture (fake depth of field)
function blurTex(base){
  const src=base.image; const c=document.createElement('canvas'); c.width=src.width/2; c.height=src.height/2;
  const g=c.getContext('2d'); g.filter='blur(7px)'; g.drawImage(src,0,0,c.width,c.height);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.needsUpdate=true; return t;
}
function FarRobots(){
  const N=320;
  const geo=useMemo(()=>{const g=new THREE.PlaneGeometry(1.47,2.2);g.translate(0,1.1,0);return g;},[]);
  const mats=useMemo(()=>[COLS[0],COLS[3],COLS[6]].map(c=>{const t=blurTex(robotTex(c));
    return new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:0.02,depthWrite:false,side:THREE.DoubleSide,roughness:1,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:0.2,color:'#a88672'});}),[]);
  const refs=[useRef(),useRef(),useRef()];
  const data=useMemo(()=>{const r=mulberry32(4242);const a=[[],[],[]];
    for(let i=0;i<N;i++){const row=Math.floor(i/(N/4));const z=-22-row*9-r()*6;const span=26+Math.abs(z)*0.75;
      a[i%3].push({x:(r()*2-1)*span,z,s:1.6+r()*0.9+(-z-22)*0.02,yaw:(r()*2-1)*0.2});} return a;},[]);
  useLayoutEffect(()=>{
    data.forEach((arr,g)=>{const m=refs[g].current;const o=new THREE.Object3D();
      arr.forEach((d,i)=>{o.position.set(d.x,0,d.z);o.rotation.set(0,d.yaw,0);o.scale.setScalar(d.s);o.updateMatrix();m.setMatrixAt(i,o.matrix);});
      m.instanceMatrix.needsUpdate=true;m.frustumCulled=false;});
  },[data]);
  return <>{data.map((arr,g)=><instancedMesh key={g} ref={refs[g]} args={[geo,mats[g],arr.length]} renderOrder={-1}/>)}</>;
}

// ---------- the set ----------
export function SetB({frame,images}){
  const {width,height}=useVideoConfig();
  const f=frame;
  const hi=cue(2,'hi'), iMade=cue(2,'i_made');
  const brief=cue(3,'brief');
  const c43=cue(4,'forty_three'), broken=cue(4,'broken'), fourOfFive=cue(4,'four_of_five');
  const second=cue(5,'second_claude'), fix=cue(5,'fix'), chip=cue(5,'graphics_chip');
  const n=lineAt(f);
  const l1=cutF(2), l3=cutF(3), l4=cutF(4), l5=cutF(5), l6=cutF(6), l7=cutF(7);
  const l5end=cutF(6);

  // screen card exists lines 2..5 (a picture of the shot; broken in line 4 until `fix`)
  const screenOn=f>=iMade&&f<l6;
  const src=(f>=broken&&f<fix)?'scrambled':'shot';
  // line-4 counter: 0 -> 43 minutes in 20 frames
  const minutes=Math.round(43*sstep((f-c43)/20));
  // small Claude: hops in on line 2, waves on line 10, shrugs on line 9
  const hopLand=hi+10, hopLen=14;
  const l7lean=n===7?sstep((f-cue(7,'its_not_you')+10)/80):0;
  const wave10=cue(10,'hand_the_link');
  return <ThreeCanvas width={width} height={height} shadows camera={{fov:38,position:[7,4,27]}}
    gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.22,outputColorSpace:THREE.SRGBColorSpace,preserveDrawingBuffer:true}}
    onCreated={({gl})=>{gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;}}>
    <color attach="background" args={['#0b0806']}/>
    <fogExp2 attach="fog" args={['#0b0806',0.014]}/>
    <Rig frame={f}/>
    <hemisphereLight args={['#9a8f86','#3a2a1e',0.75]}/>
    <directionalLight position={[60,40,90]} color="#8fa3e6" intensity={0.5}/>
    <LampB/>
    <Desk repeat={60}/>
    <FarRobots/>
    <pointLight position={[CLAUDE_X+7,3.2,5.5]} color="#ffa060" intensity={22} distance={22} decay={2}/>
    <Dust frame={f}/>

    {/* small Claude */}
    <Blob frame={f} pos={[CLAUDE_X,0,0]} size={1.0} yaw={0.16} tilt={0.03}
      hopAt={hopLand-hopLen} hopLen={hopLen} hopH={3.0} from={[0,13,0]}
      blinkPeriod={118} blinkOffset={60} idle={1}
      waveFrom={n===10?wave10:-1} waveTo={-1}
      shrugAt={cue(9,'cant_promise')} leanIn={n===7?l7lean:0} leanDir={0.0001}/>
    {/* the second, stronger Claude: 1.6x, deeper orange, hops in from the right and leans in over the others */}
    {n===5&&<Blob frame={f} pos={[4.6,0,-4.6]} size={1.6} yaw={-0.2} tilt={0.03} color="#cf5a17" emissive="#3a1004"
      hopAt={second} hopLen={16} hopH={3.2} from={[11,2,0]} blinkPeriod={131} blinkOffset={5}
      leanIn={clamp01((f-second-20)/26)} leanDir={1} idle={1}/>}

    {screenOn&&<ScreenCard frame={f} inF={iMade} pos={[3.8,0,-1.6]} rotY={-0.3} images={images} src={src} swapAt={f>=fix?fix:-999} shakeAt={broken} />}
    {/* line 3: stack of sheets */}
    {n===3&&<SheetStack frame={f} inF={brief} pos={[3.1,0,5.2]} rotY={0.25}/>}
    {/* line 4: stopwatch */}
    {n===4&&<Stopwatch frame={f} inF={c43} pos={[3.0,0,5.0]} rotY={-0.18} minutes={minutes}/>}
    {/* line 5: chip */}
    {n===5&&<ChipCard w={2.4} frame={f} inF={chip} pos={[3.2,0,4.8]} rotY={-0.15}/>}
  </ThreeCanvas>;
}

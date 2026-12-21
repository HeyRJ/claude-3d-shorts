import React, {useMemo, useRef, useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig, getInputProps} from 'remotion';
import {Blob} from './Blob';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {getLayout, COLS, WAVE_F0} from './layout';
import {cameraAt} from './camera';
import {personTex, robotTex, deskTex, clayBump} from './textures';

const FOGD=(f)=>lerp(0.011,0.0024,sstep((f-30)/170));
const FOG_COL=new THREE.Color('#0b0806');
const lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(x)=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
function popScale(k){ // k = frames since start
  if(k<0) return 0; if(k>=13) return 1;
  const t=k/13, c1=2.2, c3=c1+1;
  return Math.max(0.0001,1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2));
}
const LEAN=(f)=>(22*Math.PI/180)*sstep((f-70)/130);
const PW=1.17, PH=1.755, RW=1.47, RH=2.2;

function put(a,o,x,z,yaw,sc,lean){
  const cy=Math.cos(yaw), sy=Math.sin(yaw), c=Math.cos(-lean), n=Math.sin(-lean);
  a[o]=cy*sc;a[o+1]=0;a[o+2]=-sy*sc;a[o+3]=0;
  a[o+4]=n*sy*sc;a[o+5]=c*sc;a[o+6]=n*cy*sc;a[o+7]=0;
  a[o+8]=c*sy*sc;a[o+9]=-n*sc;a[o+10]=c*cy*sc;a[o+11]=0;
  a[o+12]=x;a[o+13]=0;a[o+14]=z;a[o+15]=1;
}
function putFlat(a,o,x,y,z,yaw,sc){
  const cy=Math.cos(yaw), sy=Math.sin(yaw);
  a[o]=cy*sc;a[o+1]=0;a[o+2]=-sy*sc;a[o+3]=0;
  a[o+4]=0;a[o+5]=1;a[o+6]=0;a[o+7]=0;
  a[o+8]=sy*sc;a[o+9]=0;a[o+10]=cy*sc;a[o+11]=0;
  a[o+12]=x;a[o+13]=y;a[o+14]=z;a[o+15]=1;
}
function Standees({frame}){
  const L=useMemo(()=>getLayout(),[]);
  const pTex=useMemo(()=>personTex(),[]);
  const rTex=useMemo(()=>COLS.map(c=>robotTex(c)),[]);
  const pGeo=useMemo(()=>{const g=new THREE.PlaneGeometry(PW,PH);g.translate(0,PH/2,0);return g;},[]);
  const rGeo=useMemo(()=>{const g=new THREE.PlaneGeometry(RW,RH);g.translate(0,RH/2,0);return g;},[]);
  const mk=(tex,ei=0.25)=>new THREE.MeshStandardMaterial({map:tex,alphaTest:0.45,side:THREE.DoubleSide,roughness:0.92,metalness:0,alphaToCoverage:true,emissive:new THREE.Color('#ffffff'),emissiveMap:tex,emissiveIntensity:ei});
  const pMat=useMemo(()=>mk(pTex,0.12),[pTex]);
  const rMats=useMemo(()=>rTex.map(t=>mk(t)),[rTex]);
  const pRef=useRef(); const rRefs=useRef([]);
  // a small paper base under every standee: from high up the crowd reads as a colour mosaic
  const bGeo=useMemo(()=>{const g=new THREE.PlaneGeometry(1.08,1.08);g.rotateX(-Math.PI/2);return g;},[]);
  const mkB=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:0.95,metalness:0,emissive:new THREE.Color(c),emissiveIntensity:0.05});
  const pbMat=useMemo(()=>mkB('#f6efe0'),[]);
  const rbMats=useMemo(()=>COLS.map(c=>mkB(c)),[]);
  const pbRef=useRef(); const rbRefs=useRef([]);
  const far=sstep((frame-105)/95);
  pbMat.emissiveIntensity=lerp(0.05,1.0,far); pMat.emissiveIntensity=lerp(0.12,0.5,far);
  rbMats.forEach(m=>{m.emissiveIntensity=lerp(0.05,0.85,far);});
  const col=useMemo(()=>new THREE.Color(),[]);
  const lean=LEAN(frame);
  const boost=sstep((frame-100)/100);
  pMat.color.setScalar(lerp(1,1.5,boost));
  rMats.forEach(m=>{m.color.setScalar(lerp(1,1.22,boost));m.emissiveIntensity=lerp(0.25,0.5,sstep((frame-100)/80));});
  useLayoutEffect(()=>{
    const m=pRef.current; const a=m.instanceMatrix.array;
    for(let i=0;i<L.px.length;i++){
      put(a,i*16,L.px[i],L.pz[i],L.pyaw[i],L.ps[i],lean);
      if(frame===undefined||!m.instanceColor||!m.userData.done){const t=L.pt[i]*1.06; m.setColorAt(i,col.setRGB(t,t*0.96,t*0.86));}
    }
    m.userData.done=true;
    m.instanceMatrix.needsUpdate=true; m.instanceColor.needsUpdate=true; m.frustumCulled=false;
  },[L,lean]);
  useLayoutEffect(()=>{
    const b=pbRef.current; const ba=b.instanceMatrix.array;
    for(let i=0;i<L.px.length;i++) putFlat(ba,i*16,L.px[i],0.03+(i%9)*0.004,L.pz[i],L.pyaw[i],1);
    b.instanceMatrix.needsUpdate=true; b.frustumCulled=false;
  },[L]);
  useLayoutEffect(()=>{
    for(let g=0;g<10;g++){
      const m=rRefs.current[g]; const b=rbRefs.current[g]; if(!m||!b) continue;
      const arr=L.groups[g]; const a=m.instanceMatrix.array; const ba=b.instanceMatrix.array;
      let cnt=0;
      for(let n=0;n<arr.length;n++){
        const i=arr[n]; const k=frame-L.ast[i];
        if(k<0) continue;
        const ps=popScale(k);
        put(a,cnt*16,L.ax[i],L.az[i],L.ayaw[i],L.as[i]*ps,lean);
        putFlat(ba,cnt*16,L.ax[i],0.03+(i%9)*0.004,L.az[i],L.ayaw[i],Math.min(1,ps));
        cnt++;
      }
      m.count=cnt; m.instanceMatrix.needsUpdate=true; m.frustumCulled=false;
      b.count=cnt; b.instanceMatrix.needsUpdate=true; b.frustumCulled=false;
    }
  },[frame,L,lean]);
  return <>
    <instancedMesh ref={pbRef} args={[bGeo,pbMat,L.px.length]} receiveShadow/>
    {rbMats.map((mat,g)=><instancedMesh key={'b'+g} ref={el=>rbRefs.current[g]=el} args={[bGeo,mat,L.groups[g].length]} receiveShadow/>)}
    <instancedMesh ref={pRef} args={[pGeo,pMat,L.px.length]} castShadow receiveShadow/>
    {rMats.map((mat,g)=><instancedMesh key={g} ref={el=>rRefs.current[g]=el} args={[rGeo,mat,L.groups[g].length]} castShadow receiveShadow/>)}
  </>;
}

export function Desk({repeat=30}={}){
  const tex=useMemo(()=>{const t=deskTex();t.repeat.set(repeat,repeat);return t;},[repeat]);
  return <mesh rotation={[-Math.PI/2,0,0]} receiveShadow>
    <planeGeometry args={[900,900]}/>
    <meshStandardMaterial map={tex} bumpMap={tex} bumpScale={1.2} roughness={0.9} metalness={0} color="#9c9086"/>
  </mesh>;
}

export function Dust({frame}){
  const geo=useMemo(()=>{
    const N=260,p=new Float32Array(N*3);let s=991;const r=()=>{s=(s*16807)%2147483647;return s/2147483647;};
    for(let i=0;i<N;i++){p[i*3]=(r()-0.5)*160;p[i*3+1]=1+r()*60;p[i*3+2]=(r()-0.5)*160+20;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));return g;},[]);
  return <points geometry={geo} position={[Math.sin(frame*0.01)*1.5,frame*0.01,0]}>
    <pointsMaterial color="#ffd9a8" size={0.22} sizeAttenuation transparent opacity={0.28} depthWrite={false} fog/>
  </points>;
}

function Lamp(){
  const light=useMemo(()=>{
    const l=new THREE.SpotLight('#ffc58f',22,0,0.62,1.0,0);
    l.position.set(-50,128,62); l.target.position.set(0,0,25);
    l.castShadow=true; l.shadow.mapSize.set(4096,4096); l.shadow.bias=-0.0006; l.shadow.normalBias=0.03;
    l.shadow.camera.near=30; l.shadow.camera.far=300; return l;},[]);
  return <><primitive object={light}/><primitive object={light.target}/></>;
}
function Rig({frame}){
  const {camera,scene,gl}=useThree();
  const c=cameraAt(frame);
  camera.position.copy(c.pos); camera.fov=c.fov; camera.near=0.3; camera.far=1200;
  camera.up.set(0,1,0); camera.lookAt(c.target); camera.updateProjectionMatrix();
  if(scene.fog) scene.fog.density=FOGD(frame);
  gl.toneMappingExposure=lerp(1.2,1.5,sstep((frame-60)/160));
  return null;
}

// `frame` may be passed in (any 0..299 frame of the shot at any time); defaults to the current composition frame.
export const sstepA=sstep;
export const Scene=({frame:fp})=>{
  const cf=useCurrentFrame();
  const frame=fp===undefined?cf:fp;
  const {width,height}=useVideoConfig();
  return <ThreeCanvas width={width} height={height} shadows camera={{fov:38,position:[2.6,5.6,84]}}
    gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.25,outputColorSpace:THREE.SRGBColorSpace,preserveDrawingBuffer:true}}
    onCreated={({gl})=>{gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;}}>
    <color attach="background" args={['#0b0806']}/>
    <fogExp2 key={frame} attach="fog" args={['#0b0806',FOGD(frame)]}/>
    <Rig frame={frame}/>
    <hemisphereLight args={['#9a8f86','#3a2a1e',0.75]}/>
    <directionalLight position={[60,40,90]} color="#8fa3e6" intensity={0.5}/>
    <Lamp/>
    <Desk/>
    <Standees frame={frame}/>
    <Blob frame={frame} tilt={0.02+0.075*sstep(frame/60)}/>
    <pointLight position={[7,3.2,66]} color="#ffa060" intensity={22} distance={22} decay={2}/>
    <Dust frame={frame}/>
  </ThreeCanvas>;
};

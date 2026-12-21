import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mulberry32} from './layout';
import {hash} from './common';

const INK='#22223b', CREAM='#f6efe0', RED='#d7263d', ORANGE='#e8702a';
// small-overshoot pop: scale 0 -> ~1.08 -> 1 in `len` frames (8 to 10)
export function popS(k,len=9){
  if(k<0) return 0; if(k>=len) return 1;
  const t=k/len, c1=1.5, c3=c1+1;
  return Math.max(0.0001,1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2));
}
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function tex(c){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t;}
function speckle(g,w,h,seed){const r=mulberry32(seed);for(let i=0;i<700;i++){g.fillStyle=`rgba(${r()<.5?'120,100,70':'255,255,255'},${0.03+r()*0.05})`;g.fillRect(r()*w,r()*h,1+r()*2.5,1+r()*2.5);}}
const cream=(o={})=>new THREE.MeshStandardMaterial({color:CREAM,roughness:0.92,metalness:0,emissive:'#f6efe0',emissiveIntensity:0.1,...o});

// a flat paper face with an ink outline; `draw(g,w,h)` adds the drawing
function faceTex(w,h,draw,seed=1){
  const c=cv(w,h),g=c.getContext('2d');
  g.fillStyle=CREAM;g.fillRect(0,0,w,h);speckle(g,w,h,seed);
  g.lineJoin='round';g.lineCap='round';g.strokeStyle=INK;g.lineWidth=Math.max(8,w*0.022);
  const m=g.lineWidth*0.9;g.strokeRect(m,m,w-2*m,h-2*m);
  if(draw) draw(g,w,h);
  return tex(c);
}

// An upright paper card (thin box) with a fold-back strut. Origin = bottom centre on the desk.
function Card({w,h,front,t=0.08,strut=true,children}){
  const edge=useMemo(()=>cream(),[]);
  const mats=useMemo(()=>[edge,edge,edge,edge,cream({map:front}),cream({color:'#e6dcc6'})],[edge,front]);
  return <group rotation={[-0.07,0,0]}>
    <mesh position={[0,h/2,0]} castShadow receiveShadow material={mats}><boxGeometry args={[w,h,t]}/></mesh>
    {strut&&<mesh position={[0,h*0.325,-h*0.215]} rotation={[0.518,0,0]} castShadow receiveShadow material={edge}><boxGeometry args={[w*0.4,h*0.748,0.05]}/></mesh>}
    {children}
  </group>;
}

// SCREEN: a small monitor made of paper; picture is a texture on the card
export function ScreenCard({frame,inF,pos,rotY=0,images,src,swapAt=-999,shakeAt=-999,shakeLen=10,w=2.6,h=4.6}){
  const bez=useMemo(()=>faceTex(256,448,(g,W,H)=>{
    g.fillStyle=INK;g.fillRect(W*0.1,H*0.07,W*0.8,H*0.8);},3),[]);
  const k=frame-inF; const s=popS(k);
  if(s<=0) return null;
  let jx=0,jz=0,jy=0; const sk=frame-shakeAt;
  if(sk>=0&&sk<shakeLen){jx=(hash(frame*3.1)-0.5)*0.38;jy=(hash(frame*5.7)-0.5)*0.16;jz=(hash(frame*7.3)-0.5)*0.1;}
  const pk=frame-swapAt; const pulse=pk>=0&&pk<9?1+0.09*Math.sin(Math.PI*pk/9):1;
  const picW=w*0.76, picH=h*0.76;
  const map=src==='scrambled'?images.scrambled:images.shot;
  return <group position={[pos[0]+jx,pos[1]+jy,pos[2]]} rotation={[0,rotY+jz,jz*0.6]} scale={s*pulse}>
    <Card w={w} h={h} front={bez}>
      <mesh position={[0,h*0.53,0.045]}>
        <planeGeometry args={[picW,picH]}/>
        <meshStandardMaterial map={map} emissiveMap={map} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.8} color="#ffffff"/>
      </mesh>
    </Card>
  </group>;
}

// BRIEF: a tall stack of thin sheets that grows fast
export function SheetStack({frame,inF,pos,rotY=0,n=28,growLen=15}){
  const top=useMemo(()=>faceTex(256,340,(g,W,H)=>{
    g.fillStyle=INK;g.fillRect(W*0.14,H*0.1,W*0.4,H*0.05);
    const r=mulberry32(11);for(let i=0;i<10;i++){g.fillRect(W*0.14,H*0.22+i*H*0.067,W*(0.5+r()*0.34),H*0.026);}
    g.fillStyle=ORANGE;g.fillRect(W*0.14,H*0.88,W*0.22,H*0.04);},5),[]);
  const topMat=useMemo(()=>cream({map:top}),[top]);
  const side=useMemo(()=>cream(),[]);
  const mats=useMemo(()=>[side,side,topMat,side,side,side],[side,topMat]);
  const sheets=[];
  for(let i=0;i<n;i++){
    const at=inF+Math.round(i*growLen/n); const k=frame-at; if(k<0) continue;
    const p=popS(k,6); const drop=(1-Math.min(1,k/6))*1.2;
    const jx=(hash(i*1.7)-0.5)*0.22, jz=(hash(i*2.9)-0.5)*0.22, jr=(hash(i*4.3)-0.5)*0.16;
    sheets.push(<mesh key={i} position={[jx,0.07+i*0.125+drop,jz]} rotation={[0,jr,0]} scale={[p,Math.max(0.01,p),p]} castShadow receiveShadow material={i===n-1||k<8?mats:mats}>
      <boxGeometry args={[2.2,0.085,2.9]}/></mesh>);
  }
  if(!sheets.length) return null;
  return <group position={pos} rotation={[0,rotY,0]}>{sheets}</group>;
}

// STOPWATCH: round paper card on a strut, hand sweeps with `minutes`
export function Stopwatch({frame,inF,pos,rotY=0,minutes=0,r=1.25}){
  const face=useMemo(()=>{
    const c=cv(512,512),g=c.getContext('2d');g.fillStyle=CREAM;g.beginPath();g.arc(256,256,256,0,7);g.fill();speckle(g,512,512,8);
    g.strokeStyle=INK;g.lineWidth=18;g.beginPath();g.arc(256,256,238,0,7);g.stroke();
    g.lineWidth=12;g.lineCap='round';
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const l=i%3===0?44:26;g.beginPath();g.moveTo(256+Math.sin(a)*(200),256-Math.cos(a)*200);g.lineTo(256+Math.sin(a)*(200-l),256-Math.cos(a)*(200-l));g.stroke();}
    g.fillStyle=RED;g.beginPath();g.moveTo(256,70);g.lineTo(256+34,120);g.lineTo(256-34,120);g.fill();
    return tex(c);},[]);
  const ink=useMemo(()=>new THREE.MeshStandardMaterial({color:INK,roughness:0.7}),[]);
  const edge=useMemo(()=>cream(),[]);
  const k=frame-inF; const s=popS(k); if(s<=0) return null;
  const ang=-(minutes/60)*Math.PI*2;
  const cy=r*1.15;
  return <group position={pos} rotation={[0,rotY,0]} scale={s}>
    <group rotation={[-0.1,0,0]}>
      <mesh position={[0,cy,0]} rotation={[Math.PI/2,0,0]} castShadow receiveShadow material={edge}><cylinderGeometry args={[r,r,0.16,48]}/></mesh>
      <mesh position={[0,cy,0.085]}><circleGeometry args={[r*0.99,48]}/><meshStandardMaterial map={face} roughness={0.9} emissive="#f6efe0" emissiveMap={face} emissiveIntensity={0.1}/></mesh>
      <mesh position={[0,cy+r+0.2,0]} castShadow material={ink}><boxGeometry args={[0.5,0.38,0.2]}/></mesh>
      <group position={[0,cy,0.12]} rotation={[0,0,ang]}>
        <mesh position={[0,r*0.36,0]} material={ink}><boxGeometry args={[0.12,r*0.78,0.03]}/></mesh>
        <mesh material={ink}><cylinderGeometry args={[0.14,0.14,0.05,16]} /></mesh>
      </group>
      <mesh position={[0,cy*0.55,-cy*0.45]} rotation={[0.62,0,0]} castShadow material={edge}><boxGeometry args={[r*0.7,cy*1.1,0.05]}/></mesh>
    </group>
  </group>;
}

// CHIP: square card with pins
export function ChipCard({frame,inF,pos,rotY=0,w=3.1}){
  const front=useMemo(()=>faceTex(384,384,(g,W,H)=>{
    g.fillStyle=INK;
    for(let i=0;i<6;i++){const p=W*(0.26+i*0.096);g.fillRect(p-7,W*0.08,14,W*0.1);g.fillRect(p-7,H*0.82,14,W*0.1);g.fillRect(W*0.08,p-7,W*0.1,14);g.fillRect(W*0.82,p-7,W*0.1,14);}
    g.fillRect(W*0.2,H*0.2,W*0.6,H*0.6);
    g.fillStyle=ORANGE;g.fillRect(W*0.31,H*0.31,W*0.38,H*0.38);
    g.strokeStyle=CREAM;g.lineWidth=10;g.strokeRect(W*0.31,H*0.31,W*0.38,H*0.38);
    g.fillStyle=RED;g.beginPath();g.arc(W*0.27,H*0.27,9,0,7);g.fill();},7),[]);
  const k=frame-inF; const s=popS(k); if(s<=0) return null;
  return <group position={pos} rotation={[0,rotY,0]} scale={s}><Card w={w} h={w} front={front}/></group>;
}

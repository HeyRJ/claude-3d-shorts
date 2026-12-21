import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, staticFile, delayRender, continueRender, interpolate, getInputProps} from 'remotion';
import {Scene} from './Scene';
import {countAt} from './layout';

export const INK='#22223b', CREAM='#f6efe0', RED='#d7263d';
export const fmt=(n)=>n.toLocaleString('en-US');

// font loading, deterministic
let fontsStarted=false;
export function useFonts(){
  useMemo(()=>{
    if(fontsStarted) return; fontsStarted=true;
    const h=delayRender('fonts');
    const a=new FontFace('Anton',`url(${staticFile('Anton-Regular.ttf')})`);
    const b=new FontFace('Archivo Black',`url(${staticFile('ArchivoBlack-Regular.ttf')})`);
    Promise.all([a.load(),b.load()]).then(fs=>{fs.forEach(f=>document.fonts.add(f));continueRender(h);}).catch(()=>continueRender(h));
  },[]);
}

// 6-frame scale overshoot pop-in, 3-frame pop-out
export function pop(frame,inF,outF){
  const k=frame-inF;
  if(k<0) return 0;
  let s=interpolate(k,[0,2,4,6],[0,1.2,0.94,1],{extrapolateRight:'clamp',extrapolateLeft:'clamp'});
  if(outF!==undefined&&frame>=outF){s*=interpolate(frame-outF,[0,3],[1,0],{extrapolateRight:'clamp'});}
  return s;
}
function cutPoly(seed){
  let s=seed*9301+49297; const r=()=>{s=(s*9301+49297)%233280;return s/233280;};
  const j=()=>(r()*1.6).toFixed(2);
  return `polygon(${j()}% ${j()}%, 50% ${(r()*0.8).toFixed(2)}%, ${(100-r()*1.6).toFixed(2)}% ${j()}%, ${(100-r()*0.8).toFixed(2)}% 50%, ${(100-r()*1.6).toFixed(2)}% ${(100-r()*1.6).toFixed(2)}%, 50% ${(100-r()*0.8).toFixed(2)}%, ${j()}% ${(100-r()*1.6).toFixed(2)}%, ${(r()*0.8).toFixed(2)}% 50%)`;
}
const FIBRE=`url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='0.012 0.3' numOctaves='2' seed='4'/><feColorMatrix values='0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.2  0 0 0 0.5 -0.12'/></filter><rect width='300' height='300' filter='url(%23f)'/></svg>")`;

// A paper tag. x,y = centre (px). Everything inside is HTML (never in the 3D scene).
export function Tag({children,x,y,w,h,rot=-2,fill=CREAM,ink=INK,scale,seed=1,pad}){
  if(scale<=0) return null;
  return <div style={{position:'absolute',left:x-w/2,top:y-h/2,width:w,height:h,transform:`rotate(${rot}deg) scale(${scale})`,transformOrigin:'50% 50%',
    filter:'drop-shadow(7px 12px 9px rgba(0,0,0,0.55)) drop-shadow(1px 2px 2px rgba(0,0,0,0.5))'}}>
    <div style={{position:'absolute',inset:0,background:fill,clipPath:cutPoly(seed),display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',color:ink,
      boxShadow:`inset 0 0 0 5px ${fill===CREAM?INK:CREAM}33`}}>
      <div style={{position:'absolute',inset:0,backgroundImage:FIBRE,opacity:fill===CREAM?0.35:0.18,mixBlendMode:'multiply'}}/>
      <div style={{position:'relative',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>{children}</div>
    </div>
  </div>;
}
export const Anton=(fs,extra={})=>({fontFamily:'Anton',fontSize:fs,lineHeight:1,textTransform:'uppercase',letterSpacing:fs*0.01,whiteSpace:'nowrap',...extra});
export const Arch=(fs,extra={})=>({fontFamily:'Archivo Black',fontSize:fs,lineHeight:1,textTransform:'uppercase',whiteSpace:'nowrap',...extra});

export function Digits({text,fs}){
  return <div style={{display:'flex',justifyContent:'center',...Anton(fs)}}>
    {text.split('').map((ch,i)=><span key={i} style={{display:'inline-block',width:ch===','?fs*0.22:fs*0.5,textAlign:'center'}}>{ch}</span>)}
  </div>;
}

export const Look=()=>{
  useFonts();
  const f=useCurrentFrame();
  const n=countAt(f);
  const A_OUT=72;               // phase A tags leave
  const grainSeed=f;
  return <AbsoluteFill style={{background:'#000'}}>
    <Scene/>
    <AbsoluteFill style={{background:'radial-gradient(ellipse 75% 62% at 50% 52%, rgba(0,0,0,0) 38%, rgba(4,2,1,0.78) 100%)',pointerEvents:'none'}}/>
    {/* film grain, new seed per frame, very light */}
    <AbsoluteFill style={{mixBlendMode:'overlay',opacity:0.16,pointerEvents:'none'}}>
      <svg width="1080" height="1920"><filter id="gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={grainSeed}/><feColorMatrix type="saturate" values="0"/></filter><rect width="1080" height="1920" filter="url(#gr)"/></svg>
    </AbsoluteFill>

    {/* phase A: 0 - 2.4 s */}
    <Tag x={540} y={285} w={840} h={210} rot={-2} seed={3} scale={pop(f,-6,A_OUT)}>
      <div style={Anton(132)}>5,300 People</div>
    </Tag>
    <Tag x={540} y={430} w={620} h={90} rot={1.5} seed={8} fill={INK} ink={CREAM} scale={pop(f,-3,A_OUT)}>
      <div style={Arch(38)}>work at Anthropic</div>
    </Tag>
    <Tag x={320} y={870} w={470} h={96} rot={-3} seed={5} scale={pop(f,-6,A_OUT)}>
      <div style={Arch(44)}>Hi, I'm Claude.</div>
    </Tag>

    {getInputProps().label && <Tag x={870} y={1090} w={150} h={150} rot={3} seed={21} fill={INK} ink={CREAM} scale={1}><div style={Anton(110)}>{getInputProps().blob}</div></Tag>}
    {/* phase B + C: counter */}
    <Tag x={540} y={330} w={780} h={300} rot={-1.5} seed={11} fill={INK} ink={CREAM} scale={pop(f,A_OUT+4)}>
      <Digits text={fmt(n)} fs={190}/>
      <div style={{...Anton(78),marginTop:14,letterSpacing:6}}>AI <span style={{color:RED}}>AGENTS</span></div>
    </Tag>
    <Tag x={540} y={930} w={380} h={90} rot={2} seed={14} scale={pop(f,150)}>
      <div style={Arch(36)}>5,300 People</div>
    </Tag>
    <Tag x={540} y={1440} w={860} h={100} rot={-1.5} seed={17} fill={INK} ink={CREAM} scale={pop(f,226)}>
      <div style={Arch(40)}>about 8 for every employee</div>
    </Tag>
    <div style={{position:'absolute',left:96,top:1512,padding:'9px 16px',background:'rgba(12,9,7,0.72)',...Arch(26),textTransform:'none',color:CREAM,opacity:0.85*Math.min(1,Math.max(0,(f-232)/10)),letterSpacing:0.3}}>Source: Anthropic Institute, 15 Dec 2026</div>
  </AbsoluteFill>;
};

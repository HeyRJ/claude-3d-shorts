import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Scene} from './Scene';
import {SetB} from './SetB';
import {useAssets} from './assets';
import {Tag, pop, useFonts, Anton, Arch, Digits, fmt, INK, CREAM, RED} from './Look';
import {sec, cue, cutF, endF, lineAt, lerp, clamp01, sstep, CAPWORDS, line} from './common';

const ORANGE='#e8702a';
const easeOut=(t)=>1-Math.pow(1-clamp01(t),3);
const pad2=(n)=>String(n).padStart(2,'0');

// ---------- captions (script spelling, 2-4 words per group) ----------
function buildCaptions(){
  // captions.json = the script's own words with the voice take's times (make_captions.py)
  const fixed=CAPWORDS.map(w=>({t:w.t,s:w.s,e:w.e}));
  const groups=[]; let cur=[];
  const close=()=>{if(cur.length){groups.push({s:cur[0].s,text:cur.map(c=>c.t).join(' '),e:cur[cur.length-1].e});cur=[];}};
  for(let i=0;i<fixed.length;i++){
    const w=fixed[i], nx=fixed[i+1];
    cur.push(w);
    const chars=cur.map(c=>c.t).join(' ').length;
    const endP=/[.?!]$/.test(w.t), comma=/,$/.test(w.t);
    const gap=nx?nx.s-w.e:9;
    const nextLen=nx?chars+1+nx.t.length:0;
    if(endP||cur.length>=3||nextLen>24||(comma&&cur.length>=2)||gap>0.5) close();
  }
  close();
  return groups;
}
const CAPS=buildCaptions();
function Captions({f}){
  const t=f/30;
  let g=null;
  for(let i=0;i<CAPS.length;i++){const next=i+1<CAPS.length?CAPS[i+1].s:CAPS[i].e+0.6; if(t>=CAPS[i].s&&t<next){g=CAPS[i];break;}}
  if(!g) return null;
  const parts=g.text.split(' ');
  return <div style={{position:'absolute',left:0,right:0,top:1470-50,height:100,display:'flex',justifyContent:'center',alignItems:'center'}}>
    <div style={{...Arch(58),textTransform:'none',background:'rgba(12,9,7,0.82)',color:CREAM,padding:'16px 38px 14px',borderRadius:56,boxShadow:'0 6px 14px rgba(0,0,0,0.45)'}}>
      {parts.map((p,i)=><span key={i} style={{color:/\d/.test(p)?ORANGE:CREAM}}>{p}{i<parts.length-1?' ':''}</span>)}
    </div>
  </div>;
}

// ---------- little drawn things ----------
function Strike({f,at,x,y,w}){
  const p=clamp01((f-at)/6); if(p<=0) return null;
  const L=w*1.04;
  return <svg style={{position:'absolute',left:0,top:0,pointerEvents:'none'}} width="1080" height="1920">
    <path d={`M ${x-w/2-8} ${y+6} Q ${x-w*0.1} ${y-14} ${x+w*0.2} ${y+4} T ${x+w/2+12} ${y-10}`} fill="none" stroke={RED} strokeWidth="17" strokeLinecap="round"
      strokeDasharray={L*1.2} strokeDashoffset={L*1.2*(1-p)} style={{filter:'drop-shadow(3px 5px 4px rgba(0,0,0,0.6))'}}/>
  </svg>;
}
function Arrow({f,at,x,y0,y1}){
  const p=clamp01((f-at)/10); if(p<=0) return null;
  const L=(y1-y0)+160;
  return <svg style={{position:'absolute',left:0,top:0,pointerEvents:'none'}} width="1080" height="1920">
    <g fill="none" stroke={CREAM} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" style={{filter:'drop-shadow(3px 6px 5px rgba(0,0,0,0.7))'}}>
      <path d={`M ${x-6} ${y0} Q ${x+22} ${(y0+y1)/2} ${x} ${y1}`} strokeDasharray={L} strokeDashoffset={L*(1-p)}/>
      <path d={`M ${x-52} ${y1-58} L ${x} ${y1} L ${x+54} ${y1-62}`} strokeDasharray={200} strokeDashoffset={200*(1-clamp01((p-0.7)/0.3))}/>
    </g>
  </svg>;
}
function Smiley(){
  return <svg width="124" height="124" viewBox="0 0 124 124"><circle cx="62" cy="62" r="54" fill={CREAM} stroke={INK} strokeWidth="8"/>
    <circle cx="42" cy="50" r="7" fill={INK}/><circle cx="82" cy="50" r="7" fill={INK}/>
    <path d="M36 74 Q62 100 88 74" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round"/></svg>;
}
function Meter({f,at,out,y,drainFrom,drainTo}){
  const s=pop(f,at,out); if(s<=0) return null;
  const fill=lerp(1,0.33,clamp01((f-drainFrom)/Math.max(1,drainTo-drainFrom)));
  return <Tag x={540} y={y} w={820} h={150} rot={-1} seed={31} scale={s}>
    <div style={{...Arch(32),letterSpacing:1.5,marginBottom:14}}>YOUR PLAN'S LIMIT</div>
    <div style={{width:680,height:40,borderRadius:20,border:`6px solid ${INK}`,background:'#e3d8bf',position:'relative',overflow:'hidden'}}>
      <div style={{position:'absolute',left:0,top:0,bottom:0,width:`${fill*100}%`,background:fill<0.5?RED:ORANGE}}/>
    </div>
  </Tag>;
}

// ---------- timeline ----------
export const Ep01=()=>{
  useFonts();
  const images=useAssets();
  const f=useCurrentFrame();
  const n=lineAt(f);
  const useA=(n===1||n===8);
  const C=(k,name)=>cue(k,name);
  const out=(k)=>endF(k)-2;      // tags leave just before the next hard cut

  // set A frame mapping (fractional, so the shot keeps moving smoothly)
  let sf=0;
  if(n===1) sf=lerp(25,165,clamp01((f-cutF(1))/(endF(1)-cutF(1))));
  if(n===8) sf=lerp(62,150,clamp01((f-cutF(8))/(endF(8)-cutF(8))));
  sf=Math.round(sf*100)/100;

  const T=[]; // tags for this beat
  const add=(el)=>T.push(el);
  const tag=(key,inF,outF,props,children)=>{const s=pop(f,inF,outF); if(s<=0) return; add(<Tag key={key} scale={s} {...props}>{children}</Tag>);};

  if(n===1){
    tag('post',-6,out(1),{x:540,y:392,w:888,h:462,rot:-1.5,seed:3},
      <div style={{width:800,display:'flex',flexDirection:'column',gap:22}}>
        <div style={{display:'flex',alignItems:'center',gap:24}}><Smiley/><div style={Arch(46)}>AI GURU</div></div>
        <div style={{...Anton(100),whiteSpace:'normal',lineHeight:1.06,textAlign:'left'}}>MAKE VIRAL 3D<br/>VIDEOS WITH CLAUDE</div>
      </div>);
    tag('one',C(1,'one_prompt'),out(1),{x:400,y:745,w:560,h:170,rot:-3,fill:INK,ink:CREAM,seed:5},<div style={Anton(130)}>1 PROMPT.</div>);
    tag('free',C(1,'free'),out(1),{x:680,y:985,w:420,h:170,rot:3,seed:6},<div style={Anton(150,{color:RED})}>FREE.</div>);
  }
  if(n===2){
    tag('hi',C(2,'hi')+8,C(2,'not_one_prompt')-3,{x:540,y:330,w:840,h:190,rot:-2,seed:7},<div style={Anton(118)}>HI, I'M CLAUDE.</div>);
    tag('np',C(2,'not_one_prompt'),out(2),{x:540,y:330,w:700,h:210,rot:2,fill:INK,ink:CREAM,seed:9},<div style={Anton(140)}>1 PROMPT</div>);
    add(<Strike key="st" f={f} at={C(2,'not_one_prompt')+8} x={540} y={330} w={560}/>);
  }
  if(n===3){
    tag('ten',C(3,'ten_seconds'),C(3,'brief')-3,{x:540,y:330,w:700,h:190,rot:-2,seed:12},<div style={Anton(118)}>10 SECONDS</div>);
    tag('brief',C(3,'brief'),out(3),{x:540,y:255,w:760,h:170,rot:-2,seed:13},<div style={Anton(118)}>THE BRIEF</div>);
    const v=Math.round(79*easeOut((f-C(3,'seventy_nine'))/18));
    tag('79',C(3,'seventy_nine'),out(3),{x:540,y:560,w:560,h:290,rot:2,fill:INK,ink:CREAM,seed:14},
      <><Digits text={String(v)} fs={190}/><div style={{...Anton(66),marginTop:10,letterSpacing:6}}>STEPS</div></>);
  }
  if(n===4){
    const m=Math.round(43*sstep((f-C(4,'forty_three'))/20));
    tag('43',C(4,'forty_three'),C(4,'broken')-3,{x:540,y:340,w:640,h:300,rot:-2,fill:INK,ink:CREAM,seed:15},
      <><Digits text={`${pad2(m)}:00`} fs={180}/><div style={{...Anton(62),marginTop:10,letterSpacing:6}}>MINUTES</div></>);
    tag('broken',C(4,'broken'),C(4,'four_of_five')-3,{x:540,y:330,w:700,h:200,rot:2,seed:16},<div style={Anton(150,{color:RED})}>BROKEN</div>);
    tag('45',C(4,'four_of_five'),out(4),{x:540,y:300,w:880,h:180,rot:-1.5,seed:17},<div style={Anton(104)}>4 OUT OF 5 FRAMES</div>);
    tag('scr',C(4,'scrambled'),out(4),{x:540,y:480,w:640,h:150,rot:2,seed:18},<div style={Anton(100,{color:RED})}>SCRAMBLED</div>);
  }
  if(n===5){
    tag('str',C(5,'second_claude'),out(5),{x:540,y:255,w:880,h:170,rot:-2,seed:19},<div style={Anton(112)}>A STRONGER CLAUDE</div>);
    tag('gc',C(5,'graphics_chip'),out(5),{x:540,y:425,w:760,h:160,rot:2,fill:INK,ink:CREAM,seed:20},<div style={Anton(104)}>GRAPHICS CHIP</div>);
  }
  if(n===6){
    const tok=C(6,'tokens_number'), pl=C(6,'plans_limit');
    tag('fq',C(6,'free_q'),tok-3,{x:540,y:260,w:540,h:210,rot:-2,seed:21},<div style={Anton(170)}>FREE?</div>);
    tag('tf',C(6,'tools_free'),tok-3,{x:540,y:455,w:820,h:130,rot:2,seed:22},<div style={Anton(82)}>THE TOOLS: FREE</div>);
    tag('wn',C(6,'work_isnt'),tok-3,{x:540,y:610,w:880,h:130,rot:-1.5,seed:23},<div style={Anton(82)}>THE WORK: <span style={{color:RED}}>NOT FREE</span></div>);
    const v=f>=tok+30?293000:Math.round(293000*easeOut((f-tok)/30));
    tag('tok',tok,out(6),{x:540,y:330,w:840,h:330,rot:-1.5,fill:INK,ink:CREAM,seed:24},
      <><Digits text={fmt(v)} fs={176}/><div style={{...Anton(70),marginTop:10,letterSpacing:6}}>TOKENS</div></>);
    add(<Meter key="meter" f={f} at={pl} out={out(6)} y={1305} drainFrom={pl+4} drainTo={endF(6)-3}/>);
  }
  if(n===7){
    tag('ny',C(7,'its_not_you'),out(7),{x:540,y:290,w:860,h:240,rot:-1.5,seed:25},<div style={Anton(170)}>IT'S NOT YOU.</div>);
    tag('ns',C(7,'nobody_shows'),out(7),{x:540,y:495,w:860,h:120,rot:1.2,fill:INK,ink:CREAM,seed:26},<div style={Anton(62)}>NOBODY SHOWS YOU THIS PART</div>);
  }
  if(n===8){
    tag('yes',C(8,'yes'),out(8),{x:540,y:330,w:560,h:260,rot:-2,seed:27},<div style={Anton(200)}>YES.</div>);
    tag('wo',C(8,'watching_one'),out(8),{x:540,y:580,w:880,h:160,rot:1.5,fill:INK,ink:CREAM,seed:28},<div style={Anton(92)}>YOU'RE WATCHING ONE.</div>);
  }
  if(n===9){
    tag('vq',C(9,'viral_q'),out(9),{x:540,y:265,w:600,h:210,rot:-2,seed:29},<div style={Anton(160)}>VIRAL?</div>);
    tag('cp',C(9,'cant_promise'),out(9),{x:540,y:450,w:880,h:130,rot:2,fill:INK,ink:CREAM,seed:30},<div style={Anton(82)}>CAN'T PROMISE THAT.</div>);
    tag('nc',C(9,'nobody_can'),out(9),{x:540,y:600,w:700,h:140,rot:-2,seed:32},<div style={Anton(100)}>NOBODY CAN.</div>);
  }
  if(n===10){
    const d=C(10,'description'), h=C(10,'hand_the_link'), a=C(10,'ask_cost');
    tag('desc',sec(line(10).start)+10,h-3,{x:540,y:305,w:840,h:290,rot:-1.5,seed:33},<div style={{...Anton(96),whiteSpace:'normal',textAlign:'center',lineHeight:1.08}}>INSTRUCTIONS<br/>IN THE DESCRIPTION</div>);
    if(f>=d-8&&f<h-3) add(<Arrow key="ar" f={f} at={d-8} x={540} y0={480} y1={690}/>);
    tag('link',h,out(10)+2,{x:540,y:275,w:820,h:240,rot:-2,seed:34},<div style={{...Anton(100),whiteSpace:'normal',textAlign:'center',lineHeight:1.08}}>GIVE THE LINK<br/>TO YOUR CLAUDE</div>);
    tag('cost',a,out(10)+2,{x:540,y:575,w:820,h:240,rot:2,fill:INK,ink:CREAM,seed:35},<div style={{...Anton(100),whiteSpace:'normal',textAlign:'center',lineHeight:1.08}}>ASK WHAT IT<br/>WILL REALLY COST</div>);
  }

  const scale=0;
  return <AbsoluteFill style={{background:'#000'}}>
    {images&&(useA?<Scene frame={sf}/>:<SetB frame={f} images={images}/>)}
    <AbsoluteFill style={{background:'radial-gradient(ellipse 75% 62% at 50% 52%, rgba(0,0,0,0) 38%, rgba(4,2,1,0.78) 100%)',pointerEvents:'none'}}/>
    <AbsoluteFill style={{mixBlendMode:'overlay',opacity:0.16,pointerEvents:'none'}}>
      <svg width="1080" height="1920"><filter id="gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f}/><feColorMatrix type="saturate" values="0"/></filter><rect width="1080" height="1920" filter="url(#gr)"/></svg>
    </AbsoluteFill>
    {T}
    <Captions f={f}/>
  </AbsoluteFill>;
};

// ---------- cover (one still): the claim's own words over the opening of the shot ----------
export const Cover=()=>{
  useFonts();
  return <AbsoluteFill style={{background:'#000'}}>
    <Scene frame={32}/>
    <AbsoluteFill style={{background:'radial-gradient(ellipse 75% 62% at 50% 52%, rgba(0,0,0,0) 38%, rgba(4,2,1,0.78) 100%)',pointerEvents:'none'}}/>
    <Tag x={540} y={392} w={888} h={462} rot={-1.5} seed={3} scale={1}>
      <div style={{width:800,display:'flex',flexDirection:'column',gap:22}}>
        <div style={{display:'flex',alignItems:'center',gap:24}}><Smiley/><div style={Arch(46)}>AI GURU</div></div>
        <div style={{...Anton(100),whiteSpace:'normal',lineHeight:1.06,textAlign:'left'}}>MAKE VIRAL 3D<br/>VIDEOS WITH CLAUDE</div>
      </div>
    </Tag>
    <Tag x={350} y={748} w={560} h={170} rot={-3} fill={INK} ink={CREAM} seed={5} scale={1}><div style={Anton(130)}>1 PROMPT.</div></Tag>
    <Tag x={800} y={905} w={420} h={170} rot={3} seed={6} scale={1}><div style={Anton(150,{color:RED})}>FREE.</div></Tag>
  </AbsoluteFill>;
};

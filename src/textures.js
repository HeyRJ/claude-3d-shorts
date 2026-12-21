import * as THREE from 'three';
import {mulberry32} from './layout';
const INK='#22223b', CREAM='#f6efe0', RED='#d7263d';
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function finish(c,srgb=true){
  const t=new THREE.CanvasTexture(c);
  if(srgb) t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=8; t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; t.magFilter=THREE.LinearFilter;
  t.needsUpdate=true; return t;
}
function paperSpeckle(ctx,w,h,seed,clipFn){
  const r=mulberry32(seed);
  ctx.save(); clipFn(); 
  for(let i=0;i<900;i++){ctx.fillStyle=`rgba(${r()<.5?'120,100,70':'255,255,255'},${0.03+r()*0.05})`;ctx.fillRect(r()*w,r()*h,1+r()*2.5,1+r()*2.5);}
  ctx.restore();
}
export function personTex(){
  const W=512,H=768,c=cv(W,H),g=c.getContext('2d');
  g.lineJoin='round'; g.lineCap='round';
  const shape=()=>{
    g.beginPath();
    // body: rounded shoulders widening to a flat base
    g.moveTo(40,H-20);
    g.lineTo(40,470);
    g.quadraticCurveTo(40,372,140,360);
    g.lineTo(372,360);
    g.quadraticCurveTo(472,372,472,470);
    g.lineTo(472,H-20);
    g.closePath();
  };
  // head
  const head=()=>{g.beginPath();g.arc(256,230,120,0,Math.PI*2);};
  g.fillStyle=CREAM; g.strokeStyle=INK; g.lineWidth=11;
  shape(); g.fill(); g.stroke();
  // neck overlap hides seam
  head(); g.fill(); g.stroke();
  // redraw shoulder top line gap: tiny collar mark
  g.lineWidth=9; g.beginPath(); g.moveTo(205,352); g.quadraticCurveTo(256,382,307,352); g.stroke();
  // face dots
  g.fillStyle=INK; g.beginPath(); g.arc(214,236,10,0,7); g.fill(); g.beginPath(); g.arc(298,236,10,0,7); g.fill();
  paperSpeckle(g,W,H,3,()=>{shape();head();});
  return finish(c);
}
export function robotTex(col){
  const W=512,H=768,c=cv(W,H),g=c.getContext('2d');
  g.lineJoin='round'; g.lineCap='round';
  // reference robot spans x -88..88, y -258..0 ; scale to canvas
  const S=2.62, ox=256, oy=H-30;
  const X=x=>ox+x*S, Y=y=>oy+y*S;
  const rect=(x,y,w,h,fill,stroke=true)=>{g.fillStyle=fill;g.fillRect(X(x),Y(y),w*S,h*S);if(stroke){g.strokeStyle=INK;g.lineWidth=8;g.strokeRect(X(x),Y(y),w*S,h*S);}};
  // legs, arms (ink)
  rect(-40,-44,26,44,INK,false); rect(14,-44,26,44,INK,false);
  rect(-88,-128,24,74,INK,false); rect(64,-128,24,74,INK,false);
  // body, head
  rect(-62,-134,124,96,col);
  // antenna
  g.fillStyle=INK; g.fillRect(X(-4),Y(-242),8*S,30*S);
  rect(-52,-218,104,82,col);
  g.fillStyle=RED; g.beginPath(); g.arc(X(0),Y(-248),11*S,0,7); g.fill(); g.strokeStyle=INK; g.lineWidth=7; g.stroke();
  // face panel + body panel
  rect(-37,-203,74,50,CREAM,false);
  rect(-31,-112,62,40,CREAM,false);
  // eyes + mouth
  g.fillStyle=INK; g.beginPath(); g.arc(X(-18),Y(-180),9*S,0,7); g.fill(); g.beginPath(); g.arc(X(18),Y(-180),9*S,0,7); g.fill();
  g.fillRect(X(-14),Y(-162),28*S,6*S);
  // chest panel marks
  g.fillStyle=col; g.fillRect(X(-20),Y(-103),40*S,6*S); g.fillRect(X(-20),Y(-90),26*S,6*S);
  paperSpeckle(g,W,H,9,()=>{g.beginPath();g.rect(X(-62),Y(-218),124*S,180*S);g.clip();});
  return finish(c);
}
export function deskTex(){
  const S=1024,c=cv(S,S),g=c.getContext('2d'),r=mulberry32(77);
  g.fillStyle='#2c241e'; g.fillRect(0,0,S,S);
  for(let i=0;i<46000;i++){
    const x=r()*S,y=r()*S,a=r()*Math.PI*2,l=6+r()*34;
    const v=r();
    g.strokeStyle=v<.5?`rgba(0,0,0,${0.05+r()*0.12})`:`rgba(230,200,170,${0.015+r()*0.04})`;
    g.lineWidth=0.5+r()*1.1;
    for(const ox of [0,-S,S]) for(const oy of [0,-S,S]){
      if((ox&&x>60&&x<S-60)||(oy&&y>60&&y<S-60)) continue;
      g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);g.stroke();
    }
  }
  const t=finish(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t;
}
export function clayBump(){
  const S=256,c=cv(S,S),g=c.getContext('2d'),r=mulberry32(5);
  g.fillStyle='#808080';g.fillRect(0,0,S,S);
  for(let i=0;i<6000;i++){const v=Math.floor(90+r()*80);g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(r()*S,r()*S,1+r()*3,1+r()*3);}
  const t=finish(c,false); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t;
}

// Deterministic layout of all standees. Pure data, seeded PRNG only.
export function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const N_PEOPLE=5300, N_AGENTS=43000;
export const AREA=1.25;                    // desk area per standee (same density for both)
export const C=Math.sqrt(AREA/Math.PI);
export const R_PEOPLE=C*Math.sqrt(N_PEOPLE);
export const R0=R_PEOPLE+0.9;              // agents start just outside the people patch
export const BLOB=[0.0,60.5];
export const CAM0=[3.5,96];
export const WAVE_F0=75, WAVE_F1=218;
const GOLD=2.399963229728653;
export const COLS=['#e8702a','#f08a3c','#d95f1f','#f4a259','#e07b39','#ef8f4a','#cf5a1c','#f29e5c','#e56f2f','#f3ad6b'];

let cache=null;
export function getLayout(){
  if(cache) return cache;
  const rnd=mulberry32(20261221);
  // people
  const px=new Float32Array(N_PEOPLE), pz=new Float32Array(N_PEOPLE), pyaw=new Float32Array(N_PEOPLE), ps=new Float32Array(N_PEOPLE), pt=new Float32Array(N_PEOPLE);
  for(let i=0;i<N_PEOPLE;i++){
    const r=C*Math.sqrt(i+0.5), a=i*GOLD+rnd()*0.0;
    const jx=(rnd()-0.5)*0.5, jz=(rnd()-0.5)*0.5;
    px[i]=Math.cos(a)*r+jx; pz[i]=Math.sin(a)*r+jz;
    pyaw[i]=(rnd()*2-1)*12*Math.PI/180; ps[i]=0.93+rnd()*0.14; pt[i]=0.9+rnd()*0.1;
  }
  // agents
  const ax=[], az=[], ayaw=[], as=[], ag=[], ast=[], apre=[];
  const rmax0=Math.sqrt(R0*R0+C*C*N_AGENTS*1.02)+2;
  let k=0, j=0;
  const tanH=Math.tan(17*Math.PI/180)*0.5625; // approx horizontal half fov (tan)
  let preCount=0;
  while(ax.length<N_AGENTS){
    const r=Math.sqrt(R0*R0+C*C*(j+0.5)), a=j*GOLD+1.1; j++;
    const jx=(rnd()-0.5)*0.5, jz=(rnd()-0.5)*0.5;
    const x=Math.cos(a)*r+jx, z=Math.sin(a)*r+jz;
    const g=Math.floor(rnd()*10), yaw=(rnd()*2-1)*12*Math.PI/180, sc=0.92+rnd()*0.16, jt=(rnd()*2-1)*3;
    // exclusion zones: the presenter and the camera start spot
    if(Math.hypot(x-BLOB[0],z-BLOB[1])<3.2) continue;
    // pre-standing: flanks of the first frame
    let pre=false;
    const dz=CAM0[1]-z;
    if(r<66 && dz>20 && dz<48){const ax0=CAM0[0]*(1-dz/50); const nx=Math.abs(x-ax0)/(tanH*dz); if(nx>0.55&&nx<1.0) pre=true;}
    ax.push(x); az.push(z); ayaw.push(yaw); as.push(sc); ag.push(g); apre.push(pre);
    // start frame by radial wave with eased radius
    const rf=Math.min(1,Math.max(0,(r-R0)/(rmax0-R0)));
    const xe=Math.acos(1-2*rf)/Math.PI;
    let st=WAVE_F0+(WAVE_F1-WAVE_F0)*xe+jt;
    st=Math.min(WAVE_F1+2,Math.max(WAVE_F0,st));
    ast.push(pre?-1000:Math.round(st*4)/4);
    if(pre) preCount++;
  }
  // sort agents per colour group by start frame
  const groups=[];
  for(let g=0;g<10;g++) groups.push([]);
  for(let i=0;i<N_AGENTS;i++) groups[ag[i]].push(i);
  groups.forEach(arr=>arr.sort((p,q)=>ast[p]-ast[q]));
  // count curve
  const starts=Float32Array.from(ast).sort();
  cache={px,pz,pyaw,ps,pt,ax:Float32Array.from(ax),az:Float32Array.from(az),ayaw:Float32Array.from(ayaw),as:Float32Array.from(as),ast:Float32Array.from(ast),groups,starts,preCount};
  return cache;
}
// number of robots that have started popping at frame f
export function countAt(f){
  const L=getLayout(); const s=L.starts; let lo=0, hi=s.length;
  while(lo<hi){const m=(lo+hi)>>1; if(s[m]<=f) lo=m+1; else hi=m;}
  return lo;
}

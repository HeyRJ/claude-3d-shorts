// All timing comes from timing.json (seconds). A new voice take only needs new numbers there.
import timing from '../timing.json';
import wordsJson from '../words.json';
import capsJson from '../captions.json';
export const CAPWORDS=capsJson;
export const FPS=timing.fps;
export const sec=(t)=>Math.round(t*FPS);
export const TOTAL=timing.total_frames;
export const line=(n)=>timing.lines[n-1];
export const cue=(n,name)=>{const v=line(n).cues[name]; if(v===undefined) throw new Error('missing cue '+n+'.'+name); return sec(v);};
export const lineStart=(n)=>sec(line(n).start);
// hard cut on the line start, 2 frames early; line 1 starts at 0
export const cutF=(n)=>n<=1?0:sec(line(n).start)-2;
export const endF=(n)=>n>=timing.lines.length?TOTAL:cutF(n+1);
export const lineAt=(f)=>{let r=1;for(let n=1;n<=timing.lines.length;n++) if(f>=cutF(n)) r=n;return r;};
export const allCues=()=>{const o=[];timing.lines.forEach(l=>Object.entries(l.cues).forEach(([k,v])=>o.push({n:l.n,name:k,f:sec(v)})));return o;};
export const WORDS=(Array.isArray(wordsJson)?wordsJson:(wordsJson.words||Object.values(wordsJson).find(Array.isArray)));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const clamp01=(x)=>Math.min(1,Math.max(0,x));
export const sstep=(x)=>{x=clamp01(x);return x*x*(3-2*x);};
export const hash=(i)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};

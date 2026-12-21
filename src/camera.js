import * as THREE from 'three';
const sstep=(x)=>{x=Math.min(1,Math.max(0,x));return x*x*x*(x*(x*6-15)+10);};
const posC=new THREE.CatmullRomCurve3([
  new THREE.Vector3(3.5,10.5,96),
  new THREE.Vector3(11,20,108),
  new THREE.Vector3(26,120,140),
  new THREE.Vector3(0,290,170),
],false,'centripetal');
const tgtC=new THREE.CatmullRomCurve3([
  new THREE.Vector3(0,3.4,46),
  new THREE.Vector3(0,2.2,40),
  new THREE.Vector3(0,0.5,26),
  new THREE.Vector3(0,0,6),
],false,'centripetal');
const FOV=[34,40,44,46];
export function cameraAt(f){
  const x=Math.min(1,f/225);
  const u=x-Math.sin(2*Math.PI*x)/(2*Math.PI);
  const p=posC.getPoint(u), t=tgtC.getPoint(u);
  const seg=u*3, k=Math.min(2,Math.floor(seg)), fr=seg-k;
  let fov=FOV[k]+(FOV[k+1]-FOV[k])*sstep(fr);
  if(f>225){
    const q=Math.min(1,(f-225)/74);
    const d=0.03*(q-Math.sin(2*Math.PI*q)/(2*Math.PI));   // ~3% slow drift
    // dolly toward target and swing 2 degrees around it
    p.sub(t).multiplyScalar(1-d).add(t);
    const a=d*0.9; const c=Math.cos(a), s=Math.sin(a);
    const rx=p.x-t.x, rz=p.z-t.z;
    p.x=t.x+rx*c+rz*s; p.z=t.z-rx*s+rz*c;
  }
  return {pos:p,target:t,fov};
}

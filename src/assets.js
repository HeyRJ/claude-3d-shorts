import {useState,useEffect} from 'react';
import * as THREE from 'three';
import {delayRender,continueRender,staticFile} from 'remotion';

// Deterministic loader: holds the render (delayRender) until both pictures are decoded.
// Scenes are only mounted once `ready` is true, so a still never renders before the images exist.
let store=null, promise=null;
function loadImg(name){
  return new Promise((res)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=staticFile(name);});
}
function start(){
  if(promise) return promise;
  promise=Promise.all([loadImg('shot-still.jpg'),loadImg('scrambled-frame.jpg')]).then(([a,b])=>{
    const mk=(im)=>{const t=new THREE.Texture(im);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;};
    store={shot:mk(a),scrambled:mk(b)};
    return store;
  });
  return promise;
}
export function useAssets(){
  const [ready,setReady]=useState(!!store);
  const [h]=useState(()=>store?null:delayRender('ep01 pictures'));
  useEffect(()=>{
    let ok=true;
    start().then(()=>{if(ok){setReady(true);} if(h!==null) continueRender(h);});
    return ()=>{ok=false;};
  },[h]);
  return ready?store:null;
}

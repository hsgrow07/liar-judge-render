import * as THREE from 'three';
import {T,M,G,group,mat} from './util';
export const gold=()=>mat('#f7b52c',{emissive:'#3a2000',metalness:.55,roughness:.34});
export function makeCoins(parent,n,r=.09){
  const m=new THREE.InstancedMesh(G.cyl(r,r,r*.28,14),gold(),n);m.frustumCulled=false;m.castShadow=false;parent.add(m);
  const d=new THREE.Object3D();
  m.userData.set=(fn)=>{for(let i=0;i<n;i++){const s=fn(i);if(!s){d.position.set(0,-99,0);d.scale.setScalar(0);}else{d.position.set(...s[0]);d.rotation.set(...(s[1]||[0,0,0]));d.scale.setScalar(s[2]??1);}d.updateMatrix();m.setMatrixAt(i,d.matrix);}m.instanceMatrix.needsUpdate=true;};
  return m;
}
export function makeRoll(){const g=group();M(G.cyl(.085,.085,.55,14),mat('#f2e0b4'),g,[0,0,0],[0,0,Math.PI/2]);M(G.tor(.087,.02),mat('#9c1f1f'),g,[0,0,0],[0,Math.PI/2,0]);return g;}
export function makeBag(){const g=group(),m=mat('#9a5f2e');
  M(G.sph(.34,20,14),m,g,[0,.28,0],[0,0,0],[1,.85,1]);M(G.cone(.2,.3,14),m,g,[0,.62,0],[Math.PI,0,0]);M(G.tor(.1,.03),mat('#e8cf94'),g,[0,.66,0],[Math.PI/2,0,0]);
  M(G.cyl(.14,.09,.12,12,true),mat('#9a5f2e',{side:THREE.DoubleSide}),g,[0,.75,0]);M(G.tor(.1,.02),gold(),g,[0,.28,.335]);return g;}
export function sparkles(parent,n,color,size){
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));
  const m=new THREE.PointsMaterial({color,size,map:T.soft(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
  const p=new THREE.Points(geo,m);p.frustumCulled=false;parent.add(p);
  p.userData.set=(fn)=>{const a=geo.attributes.position;for(let i=0;i<n;i++){const s=fn(i);a.setXYZ(i,...(s||[0,-999,0]));}a.needsUpdate=true;};
  return p;
}

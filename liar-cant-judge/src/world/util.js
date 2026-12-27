import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {mergeGeometries};
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=(x)=>{x=clamp(x);return x*x*(3-2*x);};
export const prog=(t,a,b)=>smooth((t-a)/(b-a));
export const lerp=(a,b,u)=>a+(b-a)*u;
export function kf(t,K){
  if(t<=K[0][0]) return K[0][1];
  for(let i=1;i<K.length;i++) if(t<=K[i][0]){
    const u=smooth((t-K[i-1][0])/(K[i][0]-K[i-1][0])),a=K[i-1][1],b=K[i][1];
    return Array.isArray(a)?a.map((x,j)=>lerp(x,b[j],u)):lerp(a,b,u);
  }
  return K[K.length-1][1];
}
let seed=7; export const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
export const reseed=(s)=>{seed=s;};
export const U={time:{value:0},rim:{value:new THREE.Color('#fff0d8')},rimK:{value:.35},wind:{value:1}};
export function tex(w,h,draw,rx=1,ry=1,data=false){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);if(!data)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t;
}
const speckle=(g,w,h,n,cols,r=2)=>{for(let i=0;i<n;i++){g.fillStyle=cols[(rnd()*cols.length)|0];g.beginPath();g.arc(rnd()*w,rnd()*h,.4+rnd()*r,0,7);g.fill();}};
const mottled=(g,w,h,n,cols,r)=>{for(let i=0;i<n;i++){const x=rnd()*w,y=rnd()*h,rr=r*(.4+rnd());const gr=g.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,cols[(rnd()*cols.length)|0]);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-rr,y-rr,2*rr,2*rr);}};
function star8(g,cx,cy,r){g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?r*.72:r;g.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q);}g.closePath();}
export const T={
  sand:(rx=14,ry=14)=>tex(512,512,(g,w,h)=>{g.fillStyle='#e6c391';g.fillRect(0,0,w,h);mottled(g,w,h,160,['rgba(190,140,85,.28)','rgba(255,232,190,.35)'],60);speckle(g,w,h,6000,['#cfa266','#f0d19c','#b98d5a','#e8c58b','#9d7a52'],1.4);
    g.strokeStyle='rgba(160,115,70,.16)';g.lineWidth=3;for(let y=0;y<h;y+=24){g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*.049+y)*5);g.stroke();}},rx,ry),
  ground:(rx=20,ry=20)=>tex(512,512,(g,w,h)=>{g.fillStyle='#a9b45c';g.fillRect(0,0,w,h);mottled(g,w,h,240,['rgba(120,150,50,.5)','rgba(214,196,120,.5)','rgba(96,128,46,.45)'],55);speckle(g,w,h,5000,['#8aa044','#c3c56c','#6f8c35','#d8c884'],1.6);},rx,ry),
  plaster:(base='#e8c795',rx=2,ry=1)=>tex(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);mottled(g,w,h,120,['rgba(150,95,45,.14)','rgba(255,242,214,.3)'],80);speckle(g,w,h,2400,['rgba(120,75,30,.13)','rgba(255,240,205,.2)'],2.4);
    g.lineWidth=2.5;for(let y=0;y<h;y+=51){const off=(y/51%2)*48;for(let x=-96+off;x<w;x+=96){const j=()=>rnd()*4-2;g.strokeStyle='rgba(128,85,44,.22)';g.beginPath();g.moveTo(x+j(),y+j());g.lineTo(x+92+j(),y+j());g.lineTo(x+92+j(),y+47+j());g.lineTo(x+j(),y+47+j());g.closePath();g.stroke();g.strokeStyle='rgba(255,240,210,.35)';g.beginPath();g.moveTo(x+3,y+3);g.lineTo(x+88,y+3);g.stroke();}}},rx,ry),
  cobble:(rx=6,ry=4)=>tex(512,512,(g,w,h)=>{g.fillStyle='#8f7358';g.fillRect(0,0,w,h);for(let y=0;y<9;y++)for(let x=0;x<9;x++){const cx=x*57+(y%2)*28+rnd()*8,cy=y*57+rnd()*8;g.fillStyle=['#cdae88','#bd9d79','#d9bd95','#b39373','#c8a67e'][(rnd()*5)|0];g.beginPath();g.ellipse(cx,cy,25+rnd()*4,24+rnd()*4,rnd()*3,0,7);g.fill();g.strokeStyle='rgba(255,240,215,.3)';g.lineWidth=3;g.beginPath();g.arc(cx,cy,20,3.6,5);g.stroke();}speckle(g,w,h,1800,['rgba(80,55,30,.25)','rgba(255,235,200,.25)'],1.6);},rx,ry),
  tiles:(rx=4,ry=4)=>tex(512,512,(g,w,h)=>{g.fillStyle='#d9b88c';g.fillRect(0,0,w,h);for(let y=0;y<2;y++)for(let x=0;x<2;x++){const cx=128+x*256,cy=128+y*256;g.fillStyle=['#d5ae80','#dfbc90'][(x+y)%2];g.fillRect(cx-126,cy-126,252,252);g.strokeStyle='#a9744a';g.lineWidth=7;g.strokeRect(cx-100,cy-100,200,200);g.fillStyle='#c9825a';star8(g,cx,cy,74);g.fill();g.fillStyle='#2f7f86';star8(g,cx,cy,42);g.fill();g.fillStyle='#f0d9ac';g.beginPath();g.arc(cx,cy,14,0,7);g.fill();}mottled(g,w,h,90,['rgba(120,80,40,.18)','rgba(255,240,210,.22)'],50);speckle(g,w,h,1500,['rgba(90,50,20,.18)','rgba(255,230,190,.2)'],2);},rx,ry),
  zellige:(rx=8,ry=1)=>tex(512,256,(g,w,h)=>{g.fillStyle='#f1e2bd';g.fillRect(0,0,w,h);for(let y=0;y<3;y++)for(let x=0;x<8;x++){const cx=x*64+32,cy=y*72+56;g.fillStyle=(x+y)%2?'#1f7f8c':'#2b5c9c';star8(g,cx,cy,31);g.fill();g.fillStyle='#e9b44c';star8(g,cx,cy,15);g.fill();g.fillStyle='#b5482f';g.beginPath();g.arc(cx+32,cy+36,9,0,7);g.fill();}g.fillStyle='#14606c';g.fillRect(0,0,w,16);g.fillRect(0,h-16,w,16);g.fillStyle='#e9b44c';for(let x=0;x<w;x+=24){g.fillRect(x,4,12,8);g.fillRect(x,h-12,12,8);}},rx,ry),
  wood:(base='#8a5a30',rx=1,ry=1)=>tex(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);mottled(g,w,h,60,['rgba(60,30,10,.3)','rgba(240,190,130,.2)'],90);for(let i=0;i<220;i++){g.strokeStyle=rnd()<.55?'rgba(45,22,6,.34)':'rgba(235,185,125,.2)';g.lineWidth=.6+rnd()*3.4;const y=rnd()*h;g.beginPath();g.moveTo(-10,y);g.bezierCurveTo(w*.3,y+rnd()*22-11,w*.6,y+rnd()*22-11,w+10,y+rnd()*6-3);g.stroke();}for(let i=0;i<5;i++){const x=rnd()*w,y=rnd()*h;for(let r=2;r<16;r+=3){g.strokeStyle='rgba(50,24,8,.45)';g.lineWidth=1.5;g.beginPath();g.ellipse(x,y,r*2,r,0,0,7);g.stroke();}}},rx,ry),
  bark:(rx=2,ry=3)=>tex(512,512,(g,w,h)=>{g.fillStyle='#8f7157';g.fillRect(0,0,w,h);for(let i=0;i<420;i++){const x=rnd()*w,y=rnd()*h,l=30+rnd()*120;g.strokeStyle=rnd()<.6?'rgba(55,36,22,.55)':'rgba(214,188,150,.45)';g.lineWidth=2+rnd()*7;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+rnd()*20-10,y+l*.3,x+rnd()*20-10,y+l*.6,x+rnd()*14-7,y+l);g.stroke();}mottled(g,w,h,30,['rgba(110,130,60,.35)'],60);},rx,ry),
  rings:()=>tex(256,256,(g,w,h)=>{g.fillStyle='#dcab69';g.fillRect(0,0,w,h);for(let r=10;r<122;r+=9){g.strokeStyle=r%18>8?'#9a6733':'#b9854a';g.lineWidth=2+rnd()*3;g.beginPath();for(let a=0;a<=6.3;a+=.2){const q=r+Math.sin(a*3+r)*2;g.lineTo(128+Math.cos(a)*q,128+Math.sin(a)*q);}g.stroke();}for(let i=0;i<8;i++){const a=rnd()*7;g.strokeStyle='rgba(80,45,20,.6)';g.lineWidth=2;g.beginPath();g.moveTo(128,128);g.lineTo(128+Math.cos(a)*118,128+Math.sin(a)*118);g.stroke();}g.strokeStyle='#5d3a1c';g.lineWidth=14;g.beginPath();g.arc(128,128,120,0,7);g.stroke();}),
  cloth:(base,motif,rx=3,ry=2,kind='diamond')=>tex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=3){g.fillStyle=i%6?'rgba(255,255,255,.055)':'rgba(0,0,0,.075)';g.fillRect(i,0,1.5,h);g.fillRect(0,i,w,1.5);}
    mottled(g,w,h,22,['rgba(0,0,0,.14)','rgba(255,255,255,.12)'],60);g.strokeStyle=motif;g.fillStyle=motif;g.lineWidth=2.5;
    if(kind==='stripe'){for(let x=0;x<w;x+=42){g.globalAlpha=.75;g.fillRect(x,0,7,h);g.globalAlpha=.4;g.fillRect(x+13,0,3,h);}g.globalAlpha=1;}
    else if(kind==='diamond'){for(let y=0;y<4;y++)for(let x=0;x<4;x++){const cx=32+x*64+(y%2)*32,cy=32+y*64;g.beginPath();g.moveTo(cx,cy-12);g.lineTo(cx+12,cy);g.lineTo(cx,cy+12);g.lineTo(cx-12,cy);g.closePath();g.stroke();g.beginPath();g.arc(cx,cy,3,0,7);g.fill();}}
    else if(kind==='paisley'){for(let y=0;y<4;y++)for(let x=0;x<4;x++){const cx=32+x*64+(y%2)*32,cy=32+y*64;star8(g,cx,cy,13);g.stroke();g.beginPath();g.arc(cx,cy,4,0,7);g.fill();for(let k=0;k<4;k++){g.beginPath();g.arc(cx+Math.cos(k*1.57+.78)*22,cy+Math.sin(k*1.57+.78)*22,2,0,7);g.fill();}}}},rx,ry),
  trim:(base='#c9962f',ink='#5a2a10',rx=6,ry=1)=>tex(256,64,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);g.fillStyle=ink;g.fillRect(0,4,w,5);g.fillRect(0,h-9,w,5);g.strokeStyle=ink;g.lineWidth=4;for(let x=16;x<w;x+=32){g.beginPath();g.moveTo(x,16);g.lineTo(x+13,32);g.lineTo(x,48);g.lineTo(x-13,32);g.closePath();g.stroke();g.fillStyle='#fff0c0';g.beginPath();g.arc(x,32,4,0,7);g.fill();}},rx,ry),
  weave:(rx=4,ry=4)=>tex(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){g.fillStyle=((x+y)/8)%2?'#b0b0b0':'#585858';g.fillRect(x+1,y+1,6,6);}},rx,ry,true),
  rug:(c1='#8f2224',c2='#1d4e6b')=>tex(512,768,(g,w,h)=>{g.fillStyle=c1;g.fillRect(0,0,w,h);const F=(m,c,l)=>{g.strokeStyle=c;g.lineWidth=l;g.strokeRect(m,m,w-2*m,h-2*m);};F(14,'#e0b04a',14);F(40,c2,28);F(62,'#ead9a8',6);F(80,'#e0b04a',5);for(let x=40;x<w-30;x+=34){g.fillStyle='#ead9a8';for(const y of[40,h-40]){star8(g,x,y,10);g.fill();}}for(let y=74;y<h-60;y+=34){g.fillStyle='#ead9a8';for(const x of[40,w-40]){star8(g,x,y,10);g.fill();}}
    for(let y=150;y<h-110;y+=96)for(let x=130;x<w-100;x+=96){g.fillStyle='#e0b04a';star8(g,x,y,36);g.fill();g.fillStyle=c2;star8(g,x,y,21);g.fill();g.fillStyle='#ead9a8';g.beginPath();g.arc(x,y,7,0,7);g.fill();}g.fillStyle=c2;star8(g,w/2,h/2,110);g.fill();g.fillStyle='#e0b04a';star8(g,w/2,h/2,72);g.fill();g.fillStyle=c1;star8(g,w/2,h/2,42);g.fill();for(let i=0;i<w;i+=4){g.fillStyle='rgba(0,0,0,.07)';g.fillRect(i,0,2,h);}}),
  door:()=>tex(512,1024,(g,w,h)=>{g.fillStyle='#14707a';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=64){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x,0,4,h);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(x+4,0,3,h);}
    g.strokeStyle='#0a3f46';g.lineWidth=8;for(const [y,hh] of[[60,250],[340,310],[690,290]])for(const x of[36,274]){g.strokeRect(x,y,202,hh);g.strokeStyle='#2a9aa4';g.lineWidth=3;g.strokeRect(x+12,y+12,178,hh-24);g.strokeStyle='#c9962f';g.lineWidth=5;star8(g,x+101,y+hh/2,62);g.stroke();star8(g,x+101,y+hh/2,34);g.stroke();g.strokeStyle='#0a3f46';g.lineWidth=8;}
    g.fillStyle='#f0c254';for(const y of[30,325,672,1000])for(let x=36;x<w;x+=55){g.beginPath();g.arc(x,y,9,0,7);g.fill();g.fillStyle='#7a5a14';g.beginPath();g.arc(x+2,y+2,4,0,7);g.fill();g.fillStyle='#f0c254';}mottled(g,w,h,60,['rgba(0,0,0,.2)','rgba(255,255,255,.08)'],70);}),
  lattice:()=>tex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#6b3f1f';g.lineWidth=11;for(let y=0;y<=256;y+=64)for(let x=0;x<=256;x+=64){star8(g,x,y,30);g.stroke();g.beginPath();g.moveTo(x-32,y-32);g.lineTo(x+32,y+32);g.moveTo(x+32,y-32);g.lineTo(x-32,y+32);g.stroke();}},3,2),
  stripes:(a,b)=>tex(256,64,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?a:b;g.fillRect(i*32,0,32,h);}for(let i=0;i<w;i+=4){g.fillStyle='rgba(0,0,0,.07)';g.fillRect(i,0,2,h);}}),
  windows:(base)=>tex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);mottled(g,w,h,40,['rgba(130,80,35,.18)','rgba(255,240,210,.3)'],60);for(const [x,y] of [[36,56],[158,56],[36,164],[158,164]]){g.fillStyle='#e8d3a6';g.beginPath();g.moveTo(x-8,y+66);g.lineTo(x-8,y+18);g.quadraticCurveTo(x+30,y-34,x+68,y+18);g.lineTo(x+68,y+66);g.fill();g.fillStyle='#5a3418';g.beginPath();g.moveTo(x,y+60);g.lineTo(x,y+20);g.quadraticCurveTo(x+30,y-18,x+60,y+20);g.lineTo(x+60,y+60);g.fill();g.strokeStyle='#2a7f86';g.lineWidth=5;g.beginPath();g.moveTo(x+30,y+4);g.lineTo(x+30,y+60);g.moveTo(x,y+36);g.lineTo(x+60,y+36);g.stroke();g.fillStyle='#a9744a';g.fillRect(x-10,y+62,80,8);}speckle(g,w,h,500,['rgba(120,75,30,.2)']);}),
  soft:(inner='rgba(255,255,255,1)',outer='rgba(255,255,255,0)')=>tex(128,128,(g)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,inner);gr.addColorStop(1,outer);g.fillStyle=gr;g.fillRect(0,0,128,128);}),
  leaves:(cols,blossom=false)=>tex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<(blossom?70:46);i++){const a=rnd()*7,r=Math.sqrt(rnd())*98,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;g.save();g.translate(x,y);g.rotate(rnd()*7);g.fillStyle=cols[(rnd()*cols.length)|0];
      if(blossom){for(let k=0;k<5;k++){g.rotate(1.2566);g.beginPath();g.ellipse(0,9,6,10,0,0,7);g.fill();}g.fillStyle='#f4c94a';g.beginPath();g.arc(0,0,3.5,0,7);g.fill();}
      else{g.beginPath();g.moveTo(-24,0);g.quadraticCurveTo(0,-15,24,0);g.quadraticCurveTo(0,15,-24,0);g.fill();g.strokeStyle='rgba(255,255,210,.4)';g.lineWidth=1.6;g.beginPath();g.moveTo(-20,0);g.lineTo(20,0);g.stroke();}g.restore();}}),
  letter:()=>tex(512,640,(g,w,h)=>{g.fillStyle='#f2e0b4';g.fillRect(0,0,w,h);mottled(g,w,h,40,['rgba(150,100,40,.2)'],90);speckle(g,w,h,900,['rgba(140,100,40,.18)'],3);g.strokeStyle='#4a2e14';g.lineWidth=5;g.lineCap='round';for(let y=100;y<520;y+=54){let x=w-60;g.beginPath();g.moveTo(x,y);while(x>60){const nx=x-18-rnd()*30;g.quadraticCurveTo((x+nx)/2,y+(rnd()-.5)*34,nx,y+(rnd()-.5)*7);x=nx;if(rnd()<.22){x-=24;g.moveTo(x,y);}}g.stroke();}g.fillStyle='#8c1c1c';g.beginPath();g.arc(120,560,40,0,7);g.fill();}),
};
// standard material with a soft warm rim light, shared by everything
export function std(color,opts={}){
  const {rim=1,...o}=opts;const m=new THREE.MeshStandardMaterial({color,roughness:.82,metalness:0,...o});
  m.onBeforeCompile=(s)=>{s.uniforms.uRim=U.rim;s.uniforms.uRimK=U.rimK;
    s.fragmentShader='uniform vec3 uRim;uniform float uRimK;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
    `float rimF=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),3.0);outgoingLight+=uRim*diffuseColor.rgb*rimF*uRimK*${(rim*2.2).toFixed(2)};\n#include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>'rim'+rim;return m;
}
const cache=new Map();
export function mat(color,opts={}){
  const k=color+JSON.stringify(opts,(kk,v)=>v&&v.isTexture?v.uuid:v);
  if(!cache.has(k)) cache.set(k,std(color,opts));
  return cache.get(k);
}
export function M(geo,m,parent,p=[0,0,0],r=[0,0,0],s=[1,1,1],cast=true){
  const o=new THREE.Mesh(geo,m);o.position.set(...p);o.rotation.set(...r);o.scale.set(...s);o.castShadow=cast;o.receiveShadow=true;parent&&parent.add(o);return o;
}
export const G={
  box:(a,b,c)=>{const mn=Math.min(a,b,c),mx=Math.max(a,b,c);return mn<.03||mx>20?new THREE.BoxGeometry(a,b,c):new RoundedBoxGeometry(a,b,c,2,Math.min(.09,mn*.32));},
  sph:(r,a=20,b=16)=>new THREE.SphereGeometry(r,a,b),
  cyl:(a,b,h,s=16,open=false)=>new THREE.CylinderGeometry(a,b,h,s,1,open),
  cap:(r,l,a=5,b=12)=>new THREE.CapsuleGeometry(r,l,a,b),
  tor:(r,t,a=10,b=32,arc=Math.PI*2)=>new THREE.TorusGeometry(r,t,a,b,arc),
  plane:(a,b,x=1,y=1)=>new THREE.PlaneGeometry(a,b,x,y),
  cone:(r,h,s=14)=>new THREE.ConeGeometry(r,h,s),
  lathe:(pts,s=28)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),s),
};
export function group(parent,p=[0,0,0]){const g=new THREE.Group();g.position.set(...p);parent&&parent.add(g);return g;}
// tube with a radius that changes along a smooth curve through the points
export function taper(points,r0,r1,seg=14,rad=8){
  const c=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const g=new THREE.TubeGeometry(c,seg,1,rad,false);
  const P=g.attributes.position;for(let i=0;i<=seg;i++){const u=i/seg,ctr=c.getPointAt(u),r=r0+(r1-r0)*u;for(let j=0;j<=rad;j++){const k=i*(rad+1)+j;const v=new THREE.Vector3().fromBufferAttribute(P,k).sub(ctr).multiplyScalar(r).add(ctr);P.setXYZ(k,v.x,v.y,v.z);}}
  g.computeVertexNormals();return g;
}
export function inst(parent,geo,material,list,cast=false){
  const m=new THREE.InstancedMesh(geo,material,list.length);const d=new THREE.Object3D(),col=new THREE.Color();
  list.forEach((s,i)=>{d.position.set(...s.p);d.rotation.set(...(s.r||[0,0,0]));const k=s.s??1;Array.isArray(k)?d.scale.set(...k):d.scale.setScalar(k);d.updateMatrix();m.setMatrixAt(i,d.matrix);if(s.c)m.setColorAt(i,col.set(s.c));});
  m.castShadow=cast;m.receiveShadow=true;m.frustumCulled=false;parent.add(m);return m;
}

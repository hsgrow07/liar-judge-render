// Every set in the film. One world: the round city of Baghdad around the throne hall,
// the courthouse inside it, Kufa to the west, the prison to the east.
import * as THREE from 'three';
import {T,M,G,V,group,mat,std,tex,rnd,reseed,taper} from './util';
import {Y,arch,column,pot,lantern} from './helpers';
import {Baker,palm,grass,mountains,donkey,camel} from './nature';
const PI=Math.PI;
export {Y};

const paint=(k)=>({
  gold:mat('#e8b843',{metalness:.7,roughness:.3}),marble:mat('#f3ead6',{roughness:.35}),stone:mat('#efe0c0',{roughness:.5}),
  cap:mat('#c98a52'),red:mat('#a93f30'),cream:mat('#f4e2b8'),teal:mat('#1f7f8c',{roughness:.35}),ivory:std('#ffffff',{map:T.plaster('#f6e6c4',1,1),roughness:.55}),
  wall:std('#ffffff',{map:T.plaster('#efd2a2',1,1),bumpMap:T.plaster('#808080',1,1),bumpScale:1.2}),
  wood:std('#ffffff',{map:T.wood('#8a542a'),roughness:.55}),
}[k]);
let P;const colors=()=>P||(P=Object.fromEntries(['gold','marble','stone','cap','red','cream','teal','ivory','wall','wood'].map(k=>[k,paint(k)])));
const domes=()=>['#1f8f9a','#d9a441','#3f6fb0','#3b8f6a'].map(c=>mat(c,{roughness:.3,metalness:.3}));
const flatPlane=(parent,w,d,m,x,y,z)=>M(G.plane(w,d),m,parent,[x,y,z],[-PI/2,0,0],[1,1,1],false);
const wallPlane=(parent,w,h,m,x,y,z,ry)=>M(G.plane(w,h),m,parent,[x,y,z],[0,ry,0],[1,1,1],false);
function dome(bk,x,y,z,r,m){const c=colors();bk.add(G.cyl(r*.92,r*.98,r*.45,24),c.ivory,[x,y+r*.22,z]).add(G.tor(r*.95,r*.05,8,32),c.gold,[x,y+r*.45,z],[PI/2,0,0])
  .add(G.lathe([[r*.9,0],[r*1.06,r*.32],[r*1.02,r*.66],[r*.78,r*1.02],[r*.36,r*1.3],[r*.08,r*1.52],[.001,r*1.56]],28),m,[x,y+r*.45,z])
  .add(G.cyl(r*.03,r*.05,r*.5,8),c.gold,[x,y+r*2.2,z]).add(G.sph(r*.09,10,8),c.gold,[x,y+r*2.35,z]);}
function minaret(bk,x,z,h,m){const c=colors();bk.add(G.cyl(.62,.85,h,14),c.ivory,[x,Y+h/2,z]);
  for(const u of [.62,.9]){const y=Y+h*u;bk.add(G.cyl(1.15,.75,.45,14),c.cap,[x,y,z]).add(G.tor(1.1,.07,6,24),c.gold,[x,y+.7,z],[PI/2,0,0]);}
  bk.add(G.cyl(.45,.5,1.6,12),c.ivory,[x,Y+h+.8,z]);dome(bk,x,Y+h+1.5,z,.62,m);}
function houses(bk,list){
  const c=colors(),faces=['#eecb97','#e6b27e','#f3d9aa','#dfa674','#f0cf9e'].map(k=>std('#ffffff',{map:T.windows(k)})),D=domes();
  list.forEach(([x,z,w,h],i)=>{bk.add(new THREE.BoxGeometry(w,h,w),faces[i%5],[x,Y+h/2,z]).add(new THREE.BoxGeometry(w+.22,.2,w+.22),c.cap,[x,Y+h+.1,z]);
    if(i%4===0)dome(bk,x,Y+h+.1,z,w*.32,D[i%4===0?(i>>2)%4:0]);else if(i%4===1)bk.add(new THREE.BoxGeometry(w*.5,.8,w*.5),c.wall,[x+.2,Y+h+.5,z-.2]);
    else for(let k=-1;k<=1;k++)bk.add(new THREE.BoxGeometry(.3,.34,.3),c.wall,[x+k*w*.34,Y+h+.36,z+w*.44]);});
}

// ---------------------------------------------------------------- the land, river and far mountains
export function land(scene){
  reseed(17);const g=group(scene),bk=new Baker();
  const sand=std('#ffffff',{map:T.sand(70,45),bumpMap:T.weave(140,90),bumpScale:.4});
  for(const [z0,z1] of [[-230,-76],[-64,230]]) M(new THREE.BoxGeometry(760,1.6,z1-z0),sand,g,[0,Y-.8,(z0+z1)/2],[0,0,0],[1,1,1],false);
  const m=group(g);mountains(m);m.scale.set(2,1.5,2);
  // palms and field patches between the places
  const tops=[],green=mat('#7f9a42',{roughness:1}),green2=mat('#a9ad4e',{roughness:1});
  for(let i=0;i<120;i++){const x=(rnd()-.5)*420,z=(rnd()-.5)*200;
    if(Math.hypot(x,z)<66||Math.hypot((x+190)/34,z/26)<1||Math.hypot((x-200)/36,z/26)<1||(z<-62&&z>-78)||Math.hypot(x+190,z-45)<14)continue;
    bk.add(new THREE.PlaneGeometry(6+rnd()*9,5+rnd()*8),rnd()<.5?green:green2,[x,Y+.012+rnd()*.01,z],[-PI/2,0,rnd()*.4]);}
  for(let i=0;i<46;i++){const x=-170+rnd()*105,z=(rnd()-.5)*90;tops.push(palm(g,x,z,4+rnd()*2,(rnd()-.5)));}
  for(let i=0;i<40;i++){const x=(rnd()-.5)*300,z=-58-rnd()*4;if(Math.abs(x-200)<30)continue;tops.push(palm(g,x,z,4+rnd()*2,(rnd()-.5)));}
  bk.build(g,false);
  return {g,tops};
}

// ---------------------------------------------------------------- the round city
export function roundCity(scene){
  reseed(29);const g=group(scene),bk=new Baker(),c=colors(),D=domes();
  for(const [R,h] of [[50,3.4],[60,4.6]]){
    const n=Math.round(R*2*PI/4);
    for(let i=0;i<n;i++){const a=i/n*2*PI;const gate=[0,PI/2,PI,PI*1.5].some(q=>Math.abs(Math.atan2(Math.sin(a-q),Math.cos(a-q)))<4.4/R);if(gate)continue;
      const x=Math.cos(a)*R,z=Math.sin(a)*R;bk.add(new THREE.BoxGeometry(1.2,h,R*2*PI/n+.15),c.wall,[x,Y+h/2,z],[0,-a,0]).add(new THREE.BoxGeometry(1.45,.22,R*2*PI/n+.15),c.cap,[x,Y+h+.1,z],[0,-a,0]);
      for(const k of [-1.2,0,1.2]) bk.add(new THREE.BoxGeometry(1.2,.45,.45),c.wall,[x-Math.sin(a)*k,Y+h+.42,z+Math.cos(a)*k],[0,-a,0]);
      if(i%6===0)bk.add(G.cyl(1.15,1.35,h+1.4,12),c.wall,[x,Y+(h+1.4)/2,z]).add(G.cyl(1.4,1.4,.3,12),c.cap,[x,Y+h+1.45,z]);}
    for(const q of [0,PI/2,PI,PI*1.5]){for(const s of [-1,1]){const a=q+s*5/R,x=Math.cos(a)*R,z=Math.sin(a)*R;bk.add(G.cyl(1.5,1.7,h+3,14),c.wall,[x,Y+(h+3)/2,z]);dome(bk,x,Y+h+3,z,1.1,D[0]);}
      bk.add(new THREE.BoxGeometry(1.6,1.4,9),c.ivory,[Math.cos(q)*R,Y+h+.6,Math.sin(q)*R],[0,-q,0]);}
  }
  // houses, leaving the four roads, the palace and the courthouse open
  const list=[];
  for(let r=17;r<46;r+=4.6){const n=Math.floor(r*2*PI/4.5);for(let i=0;i<n;i++){const a=i/n*2*PI+r;const x=Math.cos(a)*r+(rnd()-.5),z=Math.sin(a)*r+(rnd()-.5);
    if(Math.abs(z)<5.5||Math.abs(x)<5||(x>-52&&x<-28&&Math.abs(z)<12)||(x>-16&&x<28&&Math.abs(z)<13))continue;
    list.push([x,z,2.2+rnd()*1.6,1.8+rnd()*3.2]);}}
  for(let i=0;i<230;i++){const a=rnd()*2*PI,r=65+rnd()*22;const x=Math.cos(a)*r,z=Math.sin(a)*r;if(z<-60||Math.abs(z)<6)continue;list.push([x,z,2+rnd()*2,1.4+rnd()*2.6]);}
  houses(bk,list);
  // palace annex with the great green dome, and four minarets
  bk.add(new THREE.BoxGeometry(11,10,17),c.ivory,[18,Y+5,0]).add(new THREE.BoxGeometry(11.6,.5,17.6),c.teal,[18,Y+10.2,0]).add(new THREE.BoxGeometry(11.8,.18,17.8),c.gold,[18,Y+10.55,0]);
  dome(bk,18,Y+10.5,0,5.2,mat('#1f9a78',{roughness:.22,metalness:.45}));
  for(const s of [-1,1]){dome(bk,18,Y+10.5,s*6.8,1.6,D[0]);minaret(bk,14,s*11,13,D[0]);minaret(bk,25,s*11,13,D[1]);}
  for(const [x,z,h] of [[-26,-24,10],[-22,26,9],[34,-22,10],[30,28,11],[-44,30,8]])minaret(bk,x,z,h,D[(Math.abs(x)|0)%4]);
  // roads and the palace square
  const road=std('#ffffff',{map:T.cobble(30,3),roughness:.8});
  flatPlane(g,100,7,road,-62,Y+.02,0);flatPlane(g,7,120,std('#ffffff',{map:T.cobble(3,36),roughness:.8}),-21,Y+.025,0);flatPlane(g,96,7,road,70,Y+.015,0);
  flatPlane(g,40,30,std('#ffffff',{map:T.tiles(16,12),roughness:.7}),4,Y+.028,0);
  // a new city: scaffolding and stacked bricks
  const pole=c.wood,brick=mat('#c4784a');
  for(const [x,z] of [[-12,-20],[10,22],[-32,20],[24,-26],[-30,-30],[38,16]]){
    for(const dx of [-2,0,2])for(const dz of [-1.2,1.2])bk.add(G.cyl(.07,.08,6,6),pole,[x+dx,Y+3,z+dz]);
    for(const y of [2,4,5.8])bk.add(new THREE.BoxGeometry(4.6,.12,2.8),pole,[x,Y+y,z]);
    bk.add(new THREE.BoxGeometry(3.4,1.7,1.6),c.wall,[x,Y+.85,z]);
    for(let i=0;i<24;i++)bk.add(new THREE.BoxGeometry(.5,.24,.3),brick,[x+3+(i%4)*.55,Y+.13+Math.floor(i/8)*.25,z-1+(Math.floor(i/4)%2)*.4]);}
  bk.build(g);
  const tops=[];for(const [x,z] of [[-14,-7.5],[-14,7.5],[-25,-6],[-25,6],[-55,-6],[-55,6],[34,-7],[34,7],[-6,-14],[-6,14],[8,-15],[8,15]])tops.push(palm(g,x,z,4.8+rnd(),(rnd()-.5)));
  return {g,tops};
}

// ---------------------------------------------------------------- throne hall (x -13..11)
export function throneHall(scene){
  reseed(41);const g=group(scene),bk=new Baker(),roofBk=new Baker(),c=colors();
  const floor=std('#ffffff',{map:T.tiles(9,7),roughness:.32,metalness:.12});
  flatPlane(g,24,17,floor,-1,Y+.045,0);
  flatPlane(g,19,3.8,std('#ffffff',{map:T.rug('#8f2224','#d9a441'),roughness:.95}),-2,Y+.065,0).rotation.z=0;
  const zel=std('#ffffff',{map:T.zellige(14,1),roughness:.25}),lat=std('#ffffff',{map:T.lattice(),alphaTest:.5,side:THREE.DoubleSide}),glow=mat('#ffe3a0',{emissive:'#ffc256',emissiveIntensity:1.5});
  for(const s of [-1,1]){
    bk.add(new THREE.BoxGeometry(24,9,.5),c.wall,[-1,Y+4.5,s*8.4]);bk.add(new THREE.BoxGeometry(24.2,.25,.8),c.cap,[-1,Y+9.1,s*8.4]);
    wallPlane(g,24,1.5,zel,-1,Y+.8,s*8.12,s>0?PI:0);bk.add(G.box(24,.12,.14),c.gold,[-1,Y+1.6,s*8.1]);
    for(let x=-12;x<=8;x+=4){wallPlane(g,1.3,2.6,glow,x+2,Y+4.6,s*8.13,s>0?PI:0);wallPlane(g,1.3,2.6,lat,x+2,Y+4.6,s*8.08,s>0?PI:0);
    }
    for(let x=-10;x<=10;x+=4){const cb=new Baker();column(cb,c.marble,c.gold,x,s*4.7,5.8);cb.build(group(g,[0,Y,0]));}
    for(let x=-10;x<10;x+=4)for(const k of [-1,1])for(let i=0;i<9;i++){const a=(i+.5)/9*PI/2,px=x+2+k*2*Math.cos(a),py=5.8+1.3*Math.sin(a);bk.add(G.box(.46,.34,.4),i%2?c.red:c.cream,[px,Y+py,s*4.7],[0,0,Math.atan2(1.3*Math.cos(a),-k*2*Math.sin(a))]);}
    bk.add(G.box(20.6,.5,.55),c.ivory,[0,Y+7.4,s*4.7]).add(G.box(20.8,.14,.7),c.gold,[0,Y+7.72,s*4.7]);
    for(const x of [-8,0,8]) lantern(g,x,Y+4.5,s*3.9,1.2);
    for(const x of [-6,2]) wallPlane(g,1.6,3.2,std('#ffffff',{map:T.rug('#1d4e6b','#d9a441'),side:THREE.DoubleSide}),x,Y+3.4,s*8.0,s>0?PI:0);
  }
  // back wall with the great niche behind the throne
  bk.add(new THREE.BoxGeometry(.6,10,17),c.wall,[11.3,Y+5,0]);
  wallPlane(g,16,2.2,zel,10.98,Y+1.2,0,-PI/2);
  wallPlane(g,5,5,std('#ffffff',{map:T.zellige(4,4),roughness:.3}),10.97,Y+3.6,0,-PI/2);
  M(new THREE.CircleGeometry(2.5,40,0,PI),std('#ffffff',{map:T.zellige(3,2),roughness:.3}),g,[10.96,Y+6.1,0],[0,-PI/2,0],[1,1.1,1],false);
  arch(bk,c.gold,c.teal,10.9,Y+6.1,0,2.6,2.8,.4,.3,23);
  for(const s of [-1,1]){const cb=new Baker();column(cb,c.marble,c.gold,10.6,s*2.75,6.1);cb.build(group(g,[0,Y,0]));}
  // entrance wall with an open doorway
  for(const s of [-1,1]) bk.add(new THREE.BoxGeometry(.5,9,6),c.wall,[-13.2,Y+4.5,s*5.4]);
  arch(bk,c.red,c.cream,-12.9,Y+4.2,0,2.6,1.8,.4,.5,21);
  // dais and throne
  for(let i=0;i<3;i++) bk.add(new THREE.BoxGeometry(3.4-i*.55,.22,5.2-i*.7),i%2?c.gold:c.marble,[9.2+i*.27,Y+.11+i*.22,0]);
  const dy=Y+.66,velvet=mat('#3a1430',{roughness:.9});
  bk.add(G.box(1,.36,1.6),c.gold,[9.85,dy+.18,0]).add(G.box(.95,.1,1.4),velvet,[9.8,dy+.4,0]).add(G.box(.22,2.5,1.7),c.gold,[10.4,dy+1.25,0]).add(G.box(.1,2.1,1.3),velvet,[10.25,dy+1.2,0])
    .add(new THREE.CircleGeometry(.85,32,0,PI),c.gold,[10.28,dy+2.5,0],[0,-PI/2,0],[1,1.2,1]).add(G.sph(.14,14,10),c.gold,[10.35,dy+3.65,0]);
  for(const s of [-1,1]) bk.add(G.box(1,.16,.2),c.gold,[9.85,dy+.75,s*.82]).add(G.cyl(.06,.06,.6,8),c.gold,[9.4,dy+.45,s*.82]).add(G.sph(.12,12,10),c.gold,[9.35,dy+.86,s*.82]);
  // chess table beside the dais
  const table=group(g,[6.9,Y,-2.7]);
  M(G.cyl(.62,.62,.08,32),c.wood,table,[0,.82,0]);M(G.tor(.62,.03,8,40),c.gold,table,[0,.86,0],[PI/2,0,0]);
  M(G.cyl(.1,.14,.8,12),c.wood,table,[0,.4,0]);M(G.cyl(.34,.4,.08,20),c.wood,table,[0,.04,0]);
  const board=group(table,[0,.875,0]);M(new THREE.BoxGeometry(.82,.03,.82),c.gold,board,[0,0,0]);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++) M(new THREE.BoxGeometry(.095,.02,.095),(i+j)%2?mat('#5a3418'):mat('#f4e6c4'),board,[(i-3.5)*.095,.016,(j-3.5)*.095],[0,0,0],[1,1,1],false);
  const ivory=mat('#fff6e0',{roughness:.3}),ebony=mat('#24160e',{roughness:.3});
  const piece=(m,x,z,s=1)=>{const p=group(board,[x,.026,z]);M(G.lathe([[.001,0],[.034,0],[.03,.014],[.016,.05],[.025,.066],[.014,.082],[.001,.1]],14),m,p);p.scale.setScalar(s);return p;};
  for(const [x,z] of [[-3,2],[-1,3],[2,1],[3,3],[0,0]]) piece(ivory,(x-.5)*.095,(z-.5)*.095);
  for(const [x,z] of [[-2,-2],[3,-1],[-3,0]]) piece(ebony,(x-.5)*.095,(z-.5)*.095);
  piece(ivory,.14,-.1,1.7);
  const king=piece(ebony,-.1,-.24,2.3);M(G.sph(.016,8,6),c.gold,king,[0,.11,0]);
  // ceiling: only seen from inside
  roofBk.add(new THREE.BoxGeometry(24.6,.2,17.4),std('#1d3f63',{map:T.zellige(12,9),roughness:.6}),[-1,Y+9.45,0]);
  for(let x=-12;x<11;x+=2.6) roofBk.add(G.box(.28,.3,17),c.gold,[x,Y+9.3,0]);
  const roof=group(g);roofBk.build(roof,false);
  bk.build(g);
  return {g,roof,king};
}

// ---------------------------------------------------------------- courthouse (centre -40,0)
export function courthouse(scene){
  reseed(53);const g=group(scene,[-40,Y,0]),bk=new Baker(),c=colors();
  flatPlane(g,17,15,std('#ffffff',{map:T.tiles(7,6),roughness:.4}),0,.05,0);
  flatPlane(g,9,3.4,std('#ffffff',{map:T.rug('#1d4e6b','#d9a441'),roughness:.95}),1.5,.07,0);
  const zel=std('#ffffff',{map:T.zellige(8,1),roughness:.25});
  bk.add(new THREE.BoxGeometry(.6,6,15),c.wall,[-7.6,3,0]).add(new THREE.BoxGeometry(.9,.24,15.2),c.cap,[-7.6,6.1,0]);
  wallPlane(g,15,1.3,zel,-7.28,.7,0,PI/2);
  M(new THREE.CircleGeometry(2.1,40,0,PI),std('#ffffff',{map:T.zellige(3,2),roughness:.3}),g,[-7.27,3.7,0],[0,PI/2,0],[1,1,1],false);
  arch(bk,c.red,c.cream,-7.2,3.7,0,2.3,2,.36,.4,23);
  for(const s of [-1,1]){
    const cb=new Baker();column(cb,c.marble,c.gold,-7,s*2.45,3.7);cb.build(group(g));
    bk.add(new THREE.BoxGeometry(13,4,.45),c.wall,[-1,2,s*7.4]).add(new THREE.BoxGeometry(13.2,.2,.7),c.cap,[-1,4.1,s*7.4]);
    wallPlane(g,13,1.2,zel,-1,.65,s*7.14,s>0?PI:0);
    for(const x of [-5,-1,3]){const cc=new Baker();column(cc,c.marble,c.gold,x,s*6.1,3.6);cc.build(group(g));lantern(g,x+2,3.0,s*6.1,.5);}
    for(const x of [-5,-1])for(const k of [-1,1])for(let i=0;i<8;i++){const a=(i+.5)/8*PI/2,px=x+2+k*2*Math.cos(a),py=3.6+1*Math.sin(a);bk.add(G.box(.5,.3,.36),i%2?c.red:c.cream,[px,py,s*6.1],[0,0,Math.atan2(Math.cos(a),-k*2*Math.sin(a))]);}
    pot(bk,mat('#b8562e'),-6,0,s*4.6,1.2);pot(bk,mat('#2f8a90'),4.5,0,s*5.4,1);
  }
  for(let i=0;i<2;i++) bk.add(new THREE.BoxGeometry(2.6-i*.5,.2,3.4-i*.6),i?c.gold:c.marble,[-5.4-i*.15,.1+i*.2,0]);
  // the empty seat of the judge, with the scales beside it
  const chair=group(g,[-5.5,.4,0]),cg=new Baker(),velvet=mat('#1f6a5a',{roughness:.9});
  cg.add(G.box(1.1,.2,1.4),c.gold,[0,.55,0]).add(G.box(1,.12,1.25),velvet,[.04,.7,0]).add(G.box(.2,1.9,1.4),c.gold,[-.55,1.5,0]).add(G.box(.08,1.55,1.1),velvet,[-.43,1.5,0]).add(G.sph(.12,12,10),c.gold,[-.55,2.55,.65]).add(G.sph(.12,12,10),c.gold,[-.55,2.55,-.65]).add(G.sph(.17,12,10),c.gold,[-.55,2.62,0]);
  for(const x of [-.45,.45])for(const z of [-.6,.6])cg.add(G.cyl(.07,.09,.5,10),c.gold,[x,.25,z]);
  for(const z of [-.66,.66])cg.add(G.box(.95,.12,.14),c.wood,[0,1.05,z]).add(G.cyl(.05,.05,.3,8),c.gold,[.4,.88,z]);
  cg.build(chair);
  bk.add(G.cyl(.45,.45,.07,24),c.wood,[-5,.85,-2.1]).add(G.cyl(.08,.12,.82,10),c.wood,[-5,.42,-2.1]);
  const scale=makeScales();scale.position.set(-5,.9,-2.1);scale.scale.setScalar(.42);g.add(scale);
  bk.build(g);
  return {g,chair,scale};
}
export function makeScales(){
  const g=group(),gold=mat('#f2c24a',{metalness:.75,roughness:.28,emissive:'#4a3000'});
  M(G.cyl(.5,.62,.14,24),gold,g,[0,.07,0]);M(G.cyl(.07,.1,2.3,12),gold,g,[0,1.2,0]);M(G.sph(.14,14,10),gold,g,[0,2.46,0]);
  const beam=group(g,[0,2.3,0]);M(G.cyl(.05,.05,2.3,10),gold,beam,[0,0,0],[PI/2,0,0]);
  const pans=[-1,1].map(s=>{const p=group(beam,[0,0,s*1.12]),hang=group(p);
    for(const [dx,dz] of [[.4,0],[-.2,.35],[-.2,-.35]]) M(taper([[0,0,0],[dx*.55,-.55,dz*.55],[dx,-1.05,dz]],.012,.012,6,5),gold,hang);
    M(G.lathe([[.001,0],[.28,.02],[.46,.15],[.43,.16],[.001,.05]],24),gold,hang,[0,-1.14,0]);return hang;});
  g.userData={tilt:(a)=>{beam.rotation.x=a;pans.forEach(p=>p.rotation.x=-a);}};return g;
}

// ---------------------------------------------------------------- Kufa: the cloth merchant's street (centre -190,0)
export function kufa(scene){
  reseed(67);const g=group(scene,[-190,0,0]),bk=new Baker(),c=colors();
  flatPlane(g,30,17,std('#ffffff',{map:T.cobble(11,6),bumpMap:T.cobble(11,6),bumpScale:2,roughness:.7}),1,Y+.03,0);
  const list=[];for(let x=-13;x<17;x+=3.3){list.push([x,-10.4,3,3+rnd()*2.4],[x+1,10.4,3,3+rnd()*2.4]);}
  for(let z=-7.5;z<=7.5;z+=3.1)list.push([-12.4,z,3,4+rnd()*2]);
  for(let i=0;i<90;i++){const x=-34+rnd()*58,z=(rnd()<.5?-1:1)*(14+rnd()*16);list.push([x,z,2.4+rnd()*2,2.2+rnd()*3.6]);}
  for(let i=0;i<20;i++)list.push([-33+rnd()*16,(rnd()-.5)*24,2.6+rnd()*2,2.4+rnd()*3]);
  houses(bk,list);minaret(bk,-24,-14,11,domes()[0]);minaret(bk,-22,18,9,domes()[1]);dome(bk,-19,Y+4,6,2.4,domes()[0]);
  // the shop: striped awning, shelves of rolled cloth, counter
  const cloths=['#b23a48','#1d6b9a','#2f8a4a','#d9a441','#7a2e8a','#c2642a','#1f7a78','#e8dcc0'].map((k,i)=>std('#ffffff',{map:T.cloth(k,i%2?'#f6e3b8':'#e9c46a',3,2,i%3?'paisley':'stripe'),roughness:.9}));
  const sx=-4.6;
  bk.add(new THREE.BoxGeometry(.4,3.8,6),c.wood,[sx-1.5,Y+1.9,0]);
  for(const y of [.9,1.75,2.6,3.45]){bk.add(G.box(.9,.08,5.8),c.wood,[sx-1.0,Y+y,0]);
    for(let z=-2.5;z<=2.5;z+=.42){const m=cloths[(rnd()*8)|0];bk.add(G.cyl(.16,.16,.75,14),m,[sx-.95,Y+y+.21,z],[0,0,PI/2]).add(G.tor(.08,.02,6,14),c.cream,[sx-.56,Y+y+.21,z],[0,PI/2,0]);}}
  for(const z of [-3.15,3.15]){bk.add(G.cyl(.09,.11,4.2,10),c.wood,[sx+1.2,Y+2.1,z]).add(G.cyl(.09,.11,4.2,10),c.wood,[sx-1.5,Y+2.1,z]);}
  const roof=new THREE.PlaneGeometry(3.4,6.8,8,4);roof.rotateX(-PI/2);roof.rotateZ(-.18);
  bk.add(roof,std('#ffffff',{map:T.stripes('#c2302c','#f6e3b8'),side:THREE.DoubleSide}),[sx-.2,Y+4.25,0]);
  for(let i=0;i<17;i++)bk.add(new THREE.CircleGeometry(.2,12,PI,PI),std(i%2?'#c2302c':'#f6e3b8',{side:THREE.DoubleSide}),[sx+1.47,Y+3.95,-3.2+i*.4],[0,PI/2,0],[1,1.2,1]);
  bk.add(G.box(.85,.92,3.6),c.wood,[sx+.75,Y+.46,0]).add(G.box(1.02,.08,3.75),mat('#c99561'),[sx+.75,Y+.95,0]);
  wallPlane(g,3.2,.75,std('#ffffff',{map:T.rug('#8f2224','#1d4e6b')}),sx+1.19,Y+.48,0,PI/2);
  for(const [z,i] of [[-1.35,0],[-.95,3],[1.3,1]]) bk.add(G.cyl(.13,.13,.95,14),cloths[i],[sx+.75,Y+1.12,z],[0,0,PI/2]);
  // unrolled cloth being measured
  M(new THREE.BoxGeometry(.62,.025,1.1),cloths[1],g,[sx+.75,Y+1.005,.25]);
  for(const [x,z,i] of [[-2.4,3.9,2],[-3,-3.9,4],[-2,-4.4,5]]){for(let k=0;k<3;k++)bk.add(G.cyl(.17,.17,1.5,14),cloths[(i+k)%8],[x+k*.3,Y+.75,z],[0,0,.08-k*.07]);}
  for(const [x,z,s] of [[-2.6,4.8,1.1],[-6.2,-5,1],[3,-6.6,1.2],[5,6.4,1]]) pot(bk,mat('#b8562e'),x,Y,z,s);
  // bunting over the street
  for(const x of [-1,5,11]){const rope=[];for(let i=0;i<=12;i++){const u=i/12;rope.push([x,Y+5.3-Math.sin(u*PI)*.5,-8.8+u*17.6]);}bk.add(taper(rope,.018,.018,24,5),mat('#7a5a30'));
    for(let i=1;i<28;i++){const u=i/28;bk.add(new THREE.CircleGeometry(.24,3,PI*1.5),std(['#e8542e','#f0b62a','#2f8a90','#8a3a8a','#f6e3b8'][i%5],{side:THREE.DoubleSide}),[x,Y+5.08-Math.sin(u*PI)*.5,-8.8+u*17.6],[0,PI/2,0]);}}
  bk.build(g);
  lantern(g,sx+1.25,Y+3.2,-2.9,.35);lantern(g,sx+1.25,Y+3.2,2.9,.35);
  const tops=[palm(g,6,-7.6,5.2,.4),palm(g,9,7.6,5.6,-.4),palm(g,-9.5,-7,6,.3),palm(g,14,-7,5,.5)];
  const ass=donkey(g,[2.5,Y,-6],.5),cml=camel(g,[10,Y,-5.2],-1.2);
  return {g,tops,ass,cml};
}

// ---------------------------------------------------------------- the prison cell (centre 190,0)
export function cell(scene){
  reseed(83);const g=group(scene,[190,0,0]),bk=new Baker(),c=colors();
  const stoneT=(rx,ry)=>std('#ffffff',{map:T.plaster('#8f8478',rx,ry),bumpMap:T.plaster('#808080',rx,ry),bumpScale:3,roughness:.95});
  const s1=stoneT(2,1.5),s2=stoneT(1,1),block=['#8b7f72','#7a6f64','#998c7c'].map(k=>mat(k,{roughness:.95}));
  flatPlane(g,9,8.4,std('#ffffff',{map:T.cobble(3,3),color:'#9a948e',roughness:.9}),0,Y+.04,0);
  for(const s of [-1,1]) bk.add(new THREE.BoxGeometry(9.4,7,.5),s1,[0,Y+3.5,s*4.25]);
  // far wall with a barred window looking towards the palace
  const W=4.45;
  bk.add(new THREE.BoxGeometry(.5,2.35,8.6),s2,[W,Y+1.175,0]).add(new THREE.BoxGeometry(.5,2.7,8.6),s2,[W,Y+5.65,0]);
  for(const s of [-1,1]) bk.add(new THREE.BoxGeometry(.5,1.96,3.2),s2,[W,Y+3.33,s*2.7]);
  const iron=mat('#2b2a2c',{metalness:.7,roughness:.4});
  for(let z=-.82;z<=.83;z+=.41) bk.add(G.cyl(.03,.03,2,8),iron,[W-.1,Y+3.33,z]);
  for(const y of [2.95,3.7]) bk.add(G.cyl(.03,.03,2.2,8),iron,[W-.1,Y+y,0],[PI/2,0,0]);
  arch(bk,block[0],block[2],W-.2,Y+4.3,0,1.2,.6,.3,.3,13);
  // loose stones on the walls
  for(let i=0;i<150;i++){const side=(rnd()*3)|0,y=.2+rnd()*5.6,u=(rnd()-.5)*8;
    if(side===2&&y>1.9&&y<5&&Math.abs(u)<1.6)continue;
    bk.add(G.box(side===2?.08:.5+rnd()*.5,.24+rnd()*.16,side===2?.5+rnd()*.5:.08),block[(rnd()*3)|0],side===2?[W-.27,Y+y,u]:[u,Y+y,(side?1:-1)*3.99]);}
  // near wall with the iron door
  for(const s of [-1,1]) bk.add(new THREE.BoxGeometry(.5,7,3),s2,[-4.55,Y+3.5,s*2.8]);
  bk.add(new THREE.BoxGeometry(.5,3.4,2.7),s2,[-4.55,Y+5.3,0]);
  const door=group(g,[-4.4,Y,-1.3]);
  for(let z=.08;z<=2.6;z+=.31) M(G.cyl(.04,.04,3.5,8),iron,door,[0,1.8,z]);
  for(const y of [.35,1.8,3.35]) M(G.box(.09,.14,2.65),iron,door,[0,y,1.3]);
  // a dim passage outside the door
  bk.add(new THREE.BoxGeometry(.4,7,9),s1,[-6.9,Y+3.5,0]);for(const s of [-1,1])bk.add(new THREE.BoxGeometry(2.4,7,.4),s2,[-5.8,Y+3.5,s*3.2]);
  // straw mat, water jar, bowl
  const straw=std('#ffffff',{map:T.cloth('#b7955a','#7a5a2a',5,4,'stripe'),roughness:1});
  M(new THREE.BoxGeometry(2.4,.09,2.1),straw,g,[1.2,Y+.085,0]);
  for(let i=0;i<260;i++){bk.add(new THREE.BoxGeometry(.012,.008,.2+rnd()*.2),mat('#d9bc72'),[(rnd()-.5)*8,Y+.055,(rnd()-.5)*7.6],[0,rnd()*3,0]);}
  pot(bk,mat('#8a5238'),3.5,Y,2.9,1);bk.add(G.lathe([[.001,0],[.12,0],[.24,.12],[.21,.13],[.001,.05]],18),mat('#a4704a'),[2.9,Y+.05,2.2]);
  bk.build(g);
  lantern(g,-1,Y+3.6,-3.6,.6);lantern(g,2.6,Y+3.9,3.6,.6);
  // the ceiling is only there when the camera is inside
  const roof=group(g);M(new THREE.BoxGeometry(9.6,.2,9),mat('#4a423c'),roof,[0,Y+7.05,0],[0,0,0],[1,1,1],false);
  // the palace seen through the window
  const pal=group(g,[27,0,0]),pk=new Baker(),D=mat('#1f9a78',{roughness:.22,metalness:.45,emissive:'#0c3a2c'}),lit=mat('#ffd98a',{emissive:'#ffb23c',emissiveIntensity:2});
  pk.add(new THREE.BoxGeometry(6,4.6,13),c.ivory,[0,Y+2.3,0]).add(new THREE.BoxGeometry(6.4,.3,13.4),c.gold,[0,Y+4.7,0]);
  dome(pk,0,Y+4.8,0,2.7,D);for(const s of [-1,1]){dome(pk,0,Y+4.8,s*5,1.1,D);minaret(pk,-1,s*7.4,8,D);}
  for(let z=-5.2;z<=5.3;z+=1.3) pk.add(new THREE.BoxGeometry(.1,1.2,.55),lit,[-3.02,Y+2.3,z]);
  pk.build(pal);
  // thick whip lying coiled in the corner (seen only in the flashback beat)
  const whip=group(g,[-1.6,Y+.07,-2.6]),leather=mat('#4a2a18',{roughness:.6});
  const pts=[];for(let i=0;i<=60;i++){const a=i*.34,r=.22+i*.008;pts.push([Math.cos(a)*r,.02+(i%3)*.004,Math.sin(a)*r]);}
  M(taper(pts,.045,.03,160,8),leather,whip);M(taper([pts[60],[.95,.05,.25],[1.35,.04,-.05]],.03,.008,20,6),leather,whip);
  M(G.cyl(.07,.08,.55,10),mat('#6b3f1f'),whip,[.22,.06,0],[0,.5,PI/2]);
  // beam of light from the window
  const beam=M(G.plane(1.7,6.2),new THREE.MeshBasicMaterial({map:T.soft('rgba(200,220,255,.9)','rgba(200,220,255,0)'),transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}),g,[2.4,Y+2.1,0],[0,0,0],[1,1,1],false);
  beam.rotation.set(0,0,-.95);
  return {g,door,roof,pal,whip,beam};
}

// ---------------------------------------------------------------- the mother's room (centre -190,45)
export function motherRoom(scene){
  reseed(89);const g=group(scene,[-190,0,45]),bk=new Baker(),c=colors();
  const wall=std('#ffffff',{map:T.plaster('#d9ae7a',2,1),bumpMap:T.plaster('#808080',2,1),bumpScale:1.6});
  flatPlane(g,13,10,std('#ffffff',{map:T.cloth('#a8784a','#7a5230',8,6,'stripe'),roughness:1}),0,Y+.05,0);
  flatPlane(g,6,4.6,std('#ffffff',{map:T.rug('#7a2e3a','#2f5f6f'),roughness:.95}),-1,Y+.07,0);
  bk.add(new THREE.BoxGeometry(.5,6,10.4),wall,[-6,Y+3,0]);
  for(const s of [-1,1]) bk.add(new THREE.BoxGeometry(13,6,.5),wall,[0,Y+3,s*5.1]);
  // window with the night outside
  wallPlane(g,1.7,2.1,mat('#1c2c5a',{emissive:'#25407a',emissiveIntensity:1}),-5.72,Y+2.9,-1.9,PI/2);
  wallPlane(g,1.7,2.1,std('#ffffff',{map:T.lattice(),alphaTest:.5,side:THREE.DoubleSide}),-5.68,Y+2.9,-1.9,PI/2);
  arch(bk,c.red,c.cream,-5.66,Y+3.9,-1.9,.95,.75,.24,.2,13);
  M(G.sph(.17,14,10),mat('#fdf6d8',{emissive:'#fff0b8',emissiveIntensity:2}),g,[-5.7,Y+3.5,-2.25],[0,0,0],[.2,1,1],false);
  bk.add(G.box(.5,.14,2.2),c.wood,[-5.6,Y+1.8,-1.9]).add(G.box(.55,.1,3),c.wood,[-5.6,Y+3.1,2]);
  for(const [z,s,m] of [[1.1,.5,'#b8562e'],[2,.62,'#2f8a90'],[2.9,.45,'#c9793c']]) pot(bk,mat(m),-5.55,Y+3.15,z,s);
  for(const [x,z,k] of [[-4.6,1.6,'#2f6f4a'],[-4.2,-2.6,'#1d4e6b'],[.6,2.6,'#8f2224']]) bk.add(G.sph(.55,20,14),std('#ffffff',{map:T.cloth(k,'#f6dc92',4,3,'paisley')}),[x,Y+.2,z],[0,0,0],[1,.36,1]);
  bk.add(G.cyl(.34,.34,.06,20),c.wood,[-2,Y+.5,1.3]).add(G.cyl(.06,.09,.46,8),c.wood,[-2,Y+.25,1.3]);
  pot(bk,mat('#8a5238'),-5,Y,3.6,1.1);
  bk.build(g);
  M(G.lathe([[.001,0],[.1,0],[.14,.07],[.07,.12],[.001,.12]],16),c.gold,g,[-2,Y+.53,1.3]);
  const flame=M(G.sph(.045,10,8),mat('#ffd060',{emissive:'#ff9a20',emissiveIntensity:4}),g,[-2,Y+.73,1.3],[0,0,0],[1,2,1],false);
  lantern(g,-4.8,Y+3.8,-3.8,.5);
  return {g,flame};
}

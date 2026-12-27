import * as THREE from 'three';
import {T,M,G,V,group,mat,std,rnd,taper,inst,mergeGeometries,U} from './util';
// merge many static shapes into one mesh per material
export class Baker{
  constructor(){this.b=new Map();}
  add(geo,material,p=[0,0,0],r=[0,0,0],s=[1,1,1]){
    const g=geo.index?geo.toNonIndexed():geo.clone();
    const m=new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),new THREE.Vector3(...s));
    g.applyMatrix4(m);for(const k of Object.keys(g.attributes)) if(!['position','normal','uv'].includes(k)) g.deleteAttribute(k);
    if(!g.attributes.uv) g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
    g.clearGroups();if(!this.b.has(material))this.b.set(material,[]);this.b.get(material).push(g);return this;
  }
  build(parent,cast=true){for(const [m,list] of this.b){const o=new THREE.Mesh(mergeGeometries(list,false),m);o.castShadow=cast;o.receiveShadow=true;parent.add(o);}this.b.clear();return parent;}
}
// wind for leaves and grass
function swaying(material,amp,byHeight){
  material.onBeforeCompile=(s)=>{s.uniforms.uTime=U.time;
    s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    #ifdef USE_INSTANCING
    float ph=instanceMatrix[3].x*.73+instanceMatrix[3].z*.51+instanceMatrix[3].y*.37;
    float w=sin(uTime*1.9+ph)+.45*sin(uTime*3.7+ph*2.3);
    transformed.x+=w*${amp.toFixed(3)}*${byHeight?'position.y*position.y':'1.0'};transformed.z+=w*${(amp*.5).toFixed(3)}*${byHeight?'position.y':'1.0'};
    #endif`);};
  material.customProgramCacheKey=()=>'sway'+amp+byHeight;return material;
}
let _clump;
function clumpGeo(){
  if(_clump)return _clump;const pos=[],col=[],nor=[];
  for(let b=0;b<9;b++){const a=b*2.4,r=.03+(b%4)*.045,x=Math.cos(a)*r,z=Math.sin(a)*r,h=.28+((b*7)%5)*.07,w=.022,lean=(b%2?1:-1)*.06+x*.8,ya=a*1.7;
    const dx=Math.cos(ya)*w,dz=Math.sin(ya)*w;
    const p0=[x-dx,0,z-dz],p1=[x+dx,0,z+dz],m0=[x+lean*.4-dx*.7,h*.6,z-dz*.7],m1=[x+lean*.4+dx*.7,h*.6,z+dz*.7],tip=[x+lean,h,z+lean*.4];
    for(const tri of [[p0,p1,m1],[p0,m1,m0],[m0,m1,tip]]) for(const v of tri){pos.push(...v);const u=v[1]/h;col.push(.10+u*.42,.19+u*.45,.03+u*.14);nor.push(0,1,0);}}
  _clump=new THREE.BufferGeometry();_clump.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));_clump.setAttribute('color',new THREE.Float32BufferAttribute(col,3));_clump.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));return _clump;
}
export function grass(parent,list,tint){
  const m=swaying(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,color:tint||'#ffffff'}),.22,true);
  return inst(parent,clumpGeo(),m,list);
}
export function flowers(parent,list){
  const petal=new THREE.SphereGeometry(.05,8,6);petal.scale(1,.45,1);petal.translate(0,.3,0);
  const m=swaying(new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#2a1808'}),.18,false);
  inst(parent,petal,m,list);
  const st=new THREE.CylinderGeometry(.006,.008,.3,4);st.translate(0,.15,0);inst(parent,st,mat('#4f8a2c'),list.map(s=>({p:s.p,s:s.s})));
}
let _leafTex={};
function leafMat(kind){
  if(_leafTex[kind])return _leafTex[kind];
  const map=kind==='blossom'?T.leaves(['#ffd3de','#ffb7cb','#ffe8ee','#f59ab6'],true):kind==='bougain'?T.leaves(['#e0327a','#f25a9a','#b81e62','#3f8a34']):T.leaves(['#5f9e2e','#7dbb3a','#3f7f26','#98c94a','#b5d45c']);
  return _leafTex[kind]=swaying(new THREE.MeshLambertMaterial({map,alphaTest:.45,side:THREE.DoubleSide,emissive:'#ffffff',emissiveMap:map,emissiveIntensity:kind==='leaf'?.13:.24}),.05,false);
}
export function leafCloud(parent,kind,centers,n,size){
  const q=new THREE.PlaneGeometry(1,1),list=[];
  for(let i=0;i<n;i++){const [cx,cy,cz,r]=centers[i%centers.length];const a=rnd()*6.283,u=rnd()*2-1,k=Math.pow(rnd(),.4)*r,s=Math.sqrt(1-u*u);
    list.push({p:[cx+Math.cos(a)*s*k,cy+u*k*.72,cz+Math.sin(a)*s*k],r:[(rnd()-.5)*1.6,rnd()*6.283,(rnd()-.5)*1.6],s:size*(.7+rnd()*.6)});}
  return inst(parent,q,leafMat(kind),list,true);
}
// a broad old tree with roots, limbs and thousands of leaves
export function tree(parent,x,y,z,{h=4,spread=3,kind='leaf',n=1400,size=.55}={}){
  const g=group(parent,[x,y,z]),bark=std('#ffffff',{map:T.bark(),bumpMap:T.bark(),bumpScale:2}),bk=new Baker();
  const r=spread*.14;
  bk.add(taper([[0,0,0],[.1,h*.3,.05],[-.08,h*.62,0],[.05,h*.9,.05]],r*1.25,r*.6,18,14),bark);
  for(let i=0;i<7;i++){const a=i*.897+rnd();bk.add(taper([[Math.cos(a)*r*.4,h*.14,Math.sin(a)*r*.4],[Math.cos(a)*r*1.5,.12,Math.sin(a)*r*1.5],[Math.cos(a)*r*2.6,-.06,Math.sin(a)*r*2.6]],r*.55,r*.08,8,8),bark);}
  const centers=[[0,h*1.22,0,spread*.6]];
  for(let i=0;i<8;i++){const a=i*.785+rnd()*.5,d=spread*(.55+rnd()*.35),y0=h*(.45+rnd()*.35),end=[Math.cos(a)*d,h*(.92+rnd()*.34),Math.sin(a)*d];
    bk.add(taper([[0,y0,0],[end[0]*.42,(y0+end[1])*.52+.2,end[2]*.42],end],r*.55,r*.12,12,9),bark);
    for(const k of [.55,.8]){const s=[end[0]*k,y0+(end[1]-y0)*k+.15,end[2]*k],b=a+(rnd()-.5)*2.2;bk.add(taper([s,[s[0]+Math.cos(b)*spread*.24,s[1]+spread*.16,s[2]+Math.sin(b)*spread*.24],[s[0]+Math.cos(b)*spread*.4,s[1]+spread*.24,s[2]+Math.sin(b)*spread*.4]],r*.22,r*.05,8,7),bark);}
    centers.push([end[0],end[1]+spread*.08,end[2],spread*.4]);}
  bk.build(g);leafCloud(g,kind,centers,n,size);
  return g;
}
let _frond;
function frondGeo(){
  if(_frond)return _frond;const pos=[];const L=2.7;
  const spine=(u)=>[u*L,Math.sin(u*2.1)*.5-u*u*.95,0];
  for(let i=0;i<26;i++){const u=.05+i/27*.95,p=spine(u),p2=spine(u+.035);const len=.72*Math.sin(Math.PI*Math.min(.95,u*.85+.1));
    for(const s of [-1,1]){const tip=[p[0]+len*.62,p[1]-len*.42,s*len*.78];pos.push(...p,...p2,...tip);}}
  for(let i=0;i<12;i++){const a=spine(i/12),b=spine((i+1)/12);pos.push(a[0],a[1],.03,b[0],b[1],0,a[0],a[1],-.03);}
  _frond=new THREE.BufferGeometry();_frond.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));_frond.computeVertexNormals();return _frond;
}
export function palm(parent,x,z,h=5,lean=.5,y=.65){
  const g=group(parent,[x,y,z]),bark=std('#8d6a40',{map:T.bark(1,1)}),bark2=std('#a98450',{map:T.bark(1,1)}),bk=new Baker();
  const n=Math.round(h*4);for(let i=0;i<n;i++){const u=i/n,px=lean*u*u*1.6;bk.add(G.cyl(.19-u*.055,.14-u*.05,h/n*1.2,10),i%2?bark:bark2,[px,h/n*(i+.5),0],[0,i*.7,-lean*u*.45]);}
  bk.build(g);
  const top=group(g,[lean*1.6,h+.05,0]);
  const leaf=std('#4fa83c',{side:THREE.DoubleSide,emissive:'#14300c',roughness:.7}),leaf2=std('#7cbf42',{side:THREE.DoubleSide,emissive:'#1c3a0c',roughness:.7});
  for(let i=0;i<13;i++){const a=i/13*6.283+rnd()*.3;M(frondGeo(),i%2?leaf:leaf2,top,[0,.05,0],[0,a,(i%3)*.34-.12]);}
  M(G.sph(.2,12,10),mat('#8d6a40'),top,[0,0,0]);
  const dates=[];for(let i=0;i<70;i++){const c=i%3,a=c*2.1;dates.push({p:[Math.cos(a)*.24+(rnd()-.5)*.2,-.2-rnd()*.4,Math.sin(a)*.24+(rnd()-.5)*.2],s:[.05,.075,.05],c:i%2?'#c8761f':'#a3541a'});}
  inst(top,new THREE.SphereGeometry(1,8,6),mat('#ffffff'),dates);
  return top;
}
function ridgeNoise(x,z){let s=0,a=1,f=1;for(let i=0;i<4;i++){s+=a*(1-Math.abs(Math.sin(x*f*.11+Math.sin(z*f*.07)*2)*Math.cos(z*f*.09+x*f*.03)));a*=.5;f*=2.1;}return s/1.875;}
export function mountains(parent){
  const m=new THREE.MeshLambertMaterial({vertexColors:true});const bk=[];
  const peak=(x,z,rad,h)=>{const g=new THREE.ConeGeometry(rad,h,48,18,true);const P=g.attributes.position,col=[];
    for(let i=0;i<P.count;i++){let px=P.getX(i),py=P.getY(i),pz=P.getZ(i);const u=(py+h/2)/h;const k=ridgeNoise(px+x,pz+z+py*2);const f=1+(k-.55)*.75*(1-u*.7);px*=f;pz*=f;py+=(k-.6)*h*.16*Math.sin(u*3.1);P.setXYZ(i,px+x,py+h/2-1,pz+z);
      const snow=u+(k-.5)*.45>.68;const rock=u>.3;const c=snow?[1,.94,.9]:rock?[.55+k*.14,.34+k*.1,.27+k*.06]:[.42,.42+k*.1,.22];col.push(c[0],c[1],c[2]);}
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.deleteAttribute('uv');g.computeVertexNormals();bk.push(g);};
  for(const s of [-1,1]) for(let i=0;i<11;i++){peak(s*(165+rnd()*40),-190+i*38+rnd()*18,34+rnd()*26,24+rnd()*38);}
  for(const s of [-1,1]) for(let i=0;i<7;i++){peak(-150+i*50+((Math.abs(-150+i*50)<60)?s*20:0),s*(215+rnd()*30),34+rnd()*20,18+rnd()*26);}
  const o=new THREE.Mesh(mergeGeometries(bk,false),m);parent.add(o);return o;
}
// ---------- animals
const leg=(g,m,x,z,len,r)=>{const h=group(g,[x,len,z]);M(taper([[0,0,0],[0,-len*.5,.03],[0,-len+.04,0]],r,r*.55,8,8),m,h);M(G.cyl(r*.7,r*.8,.08,10),mat('#2b1a10'),h,[0,-len+.04,0]);return h;};
export function donkey(parent,p,ry=0){
  const g=group(parent,p);g.rotation.y=ry;const fur=mat('#8d8078'),light=mat('#e6dacb'),dk=mat('#3a2e28');
  M(G.cap(.3,.62,8,16),fur,g,[0,.92,0],[Math.PI/2,0,0]);M(G.sph(.24,16,12),light,g,[0,.82,0],[0,0,0],[1,.8,1.6]);
  M(taper([[0,1.02,.38],[0,1.34,.62],[0,1.52,.7]],.17,.11,10,12),fur,g);
  const head=group(g,[0,1.55,.72]);M(taper([[0,0,0],[0,-.08,.18],[0,-.2,.34]],.15,.095,10,12),fur,head);M(G.sph(.1,14,10),light,head,[0,-.21,.35]);
  for(const s of [-1,1]){M(taper([[s*.08,.08,0],[s*.14,.3,-.04],[s*.16,.46,-.06]],.055,.012,8,8),fur,head);M(G.sph(.03,10,8),dk,head,[s*.115,0,.12]);M(G.sph(.02,8,6),dk,head,[s*.05,-.2,.43]);}
  for(let i=0;i<14;i++) M(G.cone(.035,.13,6),dk,g,[0,1.22+i*.026,.3+i*.031],[.9,0,0]);
  M(taper([[0,1.05,-.6],[0,.85,-.72],[0,.55,-.74]],.04,.025,8,6),fur,g);M(G.sph(.07,8,6),dk,g,[0,.5,-.74],[0,0,0],[1,1.8,1]);
  for(const [x,z] of [[-.17,.34],[.17,.34],[-.17,-.34],[.17,-.34]]) leg(g,fur,x,z,.72,.085);
  M(G.box(.66,.1,.52),std('#ffffff',{map:T.rug('#2f6f8a','#8f2224')}),g,[0,1.24,-.05]);
  for(const s of [-1,1]){M(G.sph(.2,14,10),mat('#c9a063'),g,[s*.4,1.0,-.05],[0,0,0],[.7,1.1,1.1]);M(G.tor(.1,.025),mat('#7a5a30'),g,[s*.4,1.2,-.05],[Math.PI/2,0,0]);}
  g.userData.head=head;return g;
}
export function camel(parent,p,ry=0){
  const g=group(parent,p);g.rotation.y=ry;const fur=mat('#c8965c'),dk=mat('#4a2e18');
  M(G.cap(.42,.9,8,18),fur,g,[0,1.65,0],[Math.PI/2,0,0]);M(G.sph(.38,18,14),fur,g,[0,2.08,-.05],[0,0,0],[.85,1,1.1]);
  M(taper([[0,1.6,.7],[0,1.55,1.15],[0,2.2,1.32],[0,2.62,1.28]],.22,.12,18,12),fur,g);
  const head=group(g,[0,2.66,1.28]);M(taper([[0,0,0],[0,0,.22],[0,-.1,.42]],.15,.09,10,12),fur,head);
  for(const s of [-1,1]){M(G.cone(.045,.14,8),fur,head,[s*.1,.16,-.02],[0,0,-s*.3]);M(G.sph(.028,8,6),dk,head,[s*.125,.05,.13]);}
  M(taper([[0,1.7,-.85],[0,1.4,-1.0],[0,1.0,-.98]],.05,.02,8,6),fur,g);
  for(const [x,z] of [[-.24,.55],[.24,.55],[-.24,-.55],[.24,-.55]]) leg(g,fur,x,z,1.5,.13);
  M(G.box(.98,.12,.7),std('#ffffff',{map:T.rug()}),g,[0,2.02,.35]);for(const s of [-1,1]){M(G.box(.1,.6,.62),std('#ffffff',{map:T.rug()}),g,[s*.5,1.72,.35]);for(let i=0;i<6;i++) M(G.cone(.03,.12,6),mat('#e0b04a'),g,[s*.54,1.36,.1+i*.1],[Math.PI,0,0]);}
  g.userData.head=head;return g;
}
export function cat(parent,p,ry=0){
  const g=group(parent,p);g.rotation.y=ry;const fur=mat('#e8933a'),white=mat('#fff3e0'),dk=mat('#2a160b');
  M(G.sph(.2,18,14),fur,g,[0,.16,0],[0,0,0],[1,.85,1.35]);M(G.sph(.1,12,10),white,g,[0,.12,.19]);
  const head=group(g,[0,.34,.24]);M(G.sph(.13,18,14),fur,head);M(G.sph(.06,10,8),white,head,[0,-.035,.1],[0,0,0],[1.3,.8,.8]);M(G.sph(.016,8,6),mat('#d86a6a'),head,[0,-.015,.148]);
  for(const s of [-1,1]){M(G.cone(.055,.1,4),fur,head,[s*.08,.13,0],[0,0,-s*.3]);M(G.sph(.024,10,8),mat('#8fc24a',{emissive:'#3a5a18'}),head,[s*.05,.025,.113]);M(G.sph(.012,6,5),dk,head,[s*.05,.025,.134],[0,0,0],[.5,1.4,1]);}
  const tail=group(g,[0,.14,-.24]);M(taper([[0,0,0],[.14,.02,-.14],[.3,.12,-.08],[.34,.3,0]],.045,.03,14,8),fur,tail);
  g.userData={head,tail};return g;
}
export function hoopoe(parent){
  const g=group(parent),body=mat('#e59a4e'),blk=mat('#1d140e'),white=mat('#fbf3e4');
  M(G.sph(.11,16,12),body,g,[0,0,0],[0,0,0],[.85,.95,1.35]);M(G.sph(.075,14,10),body,g,[0,.11,.12]);
  M(taper([[0,.11,.18],[0,.1,.27],[0,.07,.34]],.016,.003,10,6),blk,g);
  for(let i=0;i<6;i++){const a=-.9+i*.32;const f=group(g,[0,.16,.11]);f.rotation.x=a-.2;M(G.cap(.011,.1,3,6),body,f,[0,.07,0]);M(G.sph(.016,8,6),blk,f,[0,.135,0]);}
  for(const s of [-1,1]){M(G.sph(.013,8,6),blk,g,[s*.052,.13,.165]);for(let i=0;i<4;i++) M(G.box(.02,.1,.04),i%2?white:blk,g,[s*.095,.0,-.06+i*.045],[.5,0,s*.15]);M(G.cyl(.006,.006,.09,5),blk,g,[s*.035,-.13,.02]);}
  M(G.box(.08,.02,.19),blk,g,[0,0,-.2]);return g;
}
export function turtle(parent){
  const g=group(parent),shell=std('#6b7a34',{map:T.zellige(2,2),roughness:.6}),skin=mat('#8fae5a');
  M(G.sph(.42,20,14),shell,g,[0,.04,0],[0,0,0],[1,.45,1.2]);M(G.tor(.4,.045,8,28),mat('#c9a85a'),g,[0,.03,0],[Math.PI/2,0,0],[1,1.2,1]);
  M(G.sph(.15,14,10),skin,g,[0,.07,.6],[0,0,0],[.9,.85,1.2]);for(const s of [-1,1]) M(G.sph(.03,8,6),mat('#1a1208'),g,[s*.09,.13,.7]);
  const fins=[[-1,.3],[1,.3],[-1,-.3],[1,-.3]].map(([s,z])=>{const f=group(g,[s*.36,0,z]);M(G.sph(.2,12,8),skin,f,[s*.14,0,z>0?.04:-.04],[0,s*(z>0?-.5:.5),0],[1.25,.16,.55]);return f;});
  g.userData.fins=fins;return g;
}
export function fish(parent){
  const g=group(parent),a=mat('#7fc4d8',{metalness:.5,roughness:.3}),b=mat('#f2a640',{metalness:.4,roughness:.35});
  M(G.sph(.16,16,12),a,g,[0,0,0],[0,0,0],[.55,.8,1.7]);M(G.cone(.13,.2,4),b,g,[0,0,-.33],[Math.PI/2,0,0],[.25,1,1]);M(G.cone(.06,.14,4),b,g,[0,.13,0],[-.6,0,0],[.25,1,1]);
  for(const s of [-1,1]){M(G.sph(.022,8,6),mat('#111'),g,[s*.072,.03,.17]);}return g;
}

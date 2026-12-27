import * as THREE from 'three';
import {T,M,G,group,mat,std,clamp,rnd,reseed,taper,inst,tex} from './util';
let _blob;
export function blob(parent,r,y=.02){_blob=_blob||new THREE.MeshBasicMaterial({map:T.soft('rgba(60,30,10,.34)','rgba(0,0,0,0)'),transparent:true,depthWrite:false});
  return M(G.plane(r*2,r*2),_blob,parent,[0,y,0],[-Math.PI/2,0,0],[1,1,1],false);}
const R=.3;
// a friendly head shape: narrow chin, full cheeks
function headGeo(){
  const g=new THREE.SphereGeometry(R,48,36),P=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const ny=v.y/R,nz=v.z/R;
    if(ny<0){v.x*=1-.2*ny*ny;v.z*=1-.08*ny*ny*(nz<0?3:1);} v.y*=1.08;
    const ch=Math.exp(-((Math.abs(v.x)-.16)**2+(v.y+.08)**2)/.006)*(nz>0?1:0);v.z+=ch*.022;
    P.setXYZ(i,v.x,v.y,v.z);}
  g.computeVertexNormals();return g;
}
let _iris={};
function irisTex(col){
  return _iris[col]=_iris[col]||tex(256,256,(g)=>{const c=128;g.fillStyle='#fbf6ee';g.fillRect(0,0,256,256);
    g.fillStyle='#1c0d05';g.beginPath();g.arc(c,c,122,0,7);g.fill();const gr=g.createRadialGradient(c,c+24,20,c,c,112);gr.addColorStop(0,'#d99a4a');gr.addColorStop(.55,col);gr.addColorStop(1,'#2a1206');g.fillStyle=gr;g.beginPath();g.arc(c,c,110,0,7);g.fill();
    g.strokeStyle='rgba(255,215,150,.35)';g.lineWidth=2;for(let a=0;a<6.28;a+=.13){g.beginPath();g.moveTo(c+Math.cos(a)*52,c+Math.sin(a)*52);g.lineTo(c+Math.cos(a)*(88+Math.sin(a*9)*14),c+Math.sin(a)*(88+Math.sin(a*9)*14));g.stroke();}
    g.fillStyle='#0c0502';g.beginPath();g.arc(c,c,54,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(c+38,c-44,24,0,7);g.fill();g.globalAlpha=.8;g.beginPath();g.arc(c-40,c+36,11,0,7);g.fill();g.globalAlpha=1;});
}
function irisCap(r){
  const g=new THREE.SphereGeometry(r,28,10,0,Math.PI*2,0,.62);g.rotateX(Math.PI/2);
  const P=g.attributes.position,uv=g.attributes.uv,k=r*Math.sin(.62);for(let i=0;i<P.count;i++)uv.setXY(i,.5+P.getX(i)/k*.48,.5+P.getY(i)/k*.48);return g;
}
function hand(parent,skin,s){
  const h=group(parent);h.scale.setScalar(1.3);
  M(G.cap(.052,.04,6,18),skin,h,[0,-.035,0],[0,0,0],[1.18,1,.68]);
  for(let i=0;i<4;i++){const x=(i-1.5)*.031,len=i===0?.04:i===3?.036:.052;const f=group(h,[x,-.092,0]);f.rotation.z=x*.9;
    M(taper([[0,.02,0],[0,-len*.7,.008],[0,-len-.012,.032]],.0185,.0145,10,10),skin,f);M(G.sph(.0145,10,8),skin,f,[0,-len-.012,.032]);}
  const th=group(h,[-s*.052,-.015,.012]);th.rotation.z=-s*.6;M(taper([[0,.01,0],[-s*.006,-.05,.01],[0,-.088,.03]],.027,.018,10,10),skin,th);M(G.sph(.018,10,8),skin,th,[0,-.088,.03]);
  return h;
}
export function makeHand(skinColor){const skin=mat(skinColor,{roughness:.6});const g=group();hand(g,skin,1);return g;}
export function makeChar(o){
  reseed((o.seed||1)*97+13);
  const root=group(),body=group(root);
  const skin=std(o.skin,{roughness:.55,rim:1.3}),weave=T.weave(10,10);
  const cloth=(a,b,rx,ry,k)=>std('#ffffff',{map:T.cloth(a,b,rx,ry,k),bumpMap:weave,bumpScale:.6,roughness:.88,side:THREE.DoubleSide});
  const tunic=cloth(o.tunic,o.tunicM,5,4,o.tunicK||'stripe'),vest=cloth(o.vest,o.vestM,4,3,o.vestK||'paisley');
  const trim=std('#ffffff',{map:T.trim(o.trim||'#d6a53a'),roughness:.5,metalness:.25});
  const hair=std(o.hair,{roughness:.7,rim:1.8}),dark=mat('#2a160b'),leather=mat(o.shoe||'#7a4320',{roughness:.5});
  const turb=cloth(o.turban,o.turbanM||o.turban,8,2,'stripe'),turb2=cloth(o.turban2,o.turban,8,2,'stripe');
  blob(root,.62);
  // legs and pointed shoes
  const F=!!o.female;
  const legs=[-1,1].map(s=>{const hip=group(body,[s*.13,.86,0]);M(G.lathe([[.001,-.74],[.052,-.73],[.058,-.66],[.084,-.54],[.072,-.42],[.094,-.24],[.108,-.06],[.09,.02],[.001,.03]],20),mat(o.pants||'#efe6d0'),hip);M(G.tor(.06,.016,10,24),trim,hip,[0,-.69,0],[Math.PI/2,0,0]);
    const foot=group(hip,[0,-.8,0]);M(G.sph(.108,26,18),leather,foot,[0,0,.055],[0,0,0],[1,.66,1.6]);M(taper([[0,0,.17],[0,.01,.25],[0,.07,.29]],.055,.008,10,8),leather,foot);M(G.tor(.075,.015),trim,foot,[0,.045,-.01],[Math.PI/2,0,0]);
    return {hip,foot};});
  // robe skirt with real folds
  const skirt=group(body);
  {const g=G.lathe(F?[[.43,.04],[.4,.3],[.36,.42],[.31,.66],[.255,.9],[.215,1.08]]:[[.375,.3],[.36,.42],[.31,.66],[.255,.9],[.215,1.08]],64),P=g.attributes.position;
   for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Math.atan2(x,z),f=1+.09*Math.sin(a*13+Math.sin(y*5)*.6)*clamp((1.05-y)/.6);P.setXYZ(i,x*f,y,z*f*.86);}
   g.computeVertexNormals();M(g,tunic,skirt);M(G.tor(F?.431:.376,.026,8,64),trim,skirt,[0,F?.055:.315,0],[Math.PI/2,0,0],[1,.86,1]);}
  const chest=group(body,[0,1.05,0]);
  M(G.lathe([[.215,0],[.228,.14],[.268,.32],[.272,.44],[.21,.54],[.09,.6],[.001,.61]],40),tunic,chest,[0,0,0],[0,0,0],[1,1,.78]);
  // open vest / coat with embroidered edges
  {const open=.62,len=o.coat?.86:0;
   const pts=[[o.coat?.4:.245,-len+0],[.25,.02],[.245,.14],[.292,.32],[.296,.45],[.232,.555],[.13,.6]];if(o.coat)pts.splice(1,0,[.31,-.42]);
   const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),56,open/2,Math.PI*2-open);M(g,vest,chest,[0,0,0],[0,0,0],[1,1,.82]);
   for(const s of [-1,1]){const a=s*open/2;M(taper(pts.map(([r,y])=>[Math.sin(a)*r*1.01,y,Math.cos(a)*r*.83]),.022,.022,28,8),trim,chest);}}
  // sash with knot and tassels
  const sash=std('#ffffff',{map:T.cloth(o.sash,o.sashM||'#f6e2a0',10,1,'stripe'),bumpMap:weave,bumpScale:.6});
  for(const [y,r] of [[-.02,.236],[.035,.232],[.085,.23]]) M(G.tor(r,.032,10,48),sash,chest,[0,y,0],[Math.PI/2+(y-.03)*.5,0,0],[1,.83,1]);
  M(G.sph(.055,14,10),sash,chest,[.07,.02,.2]);
  for(const [dx,l] of [[.04,.36],[.11,.29]]){M(taper([[.07,.02,.21],[dx+.02,-.14,.27],[dx,-l,.29]],.028,.022,12,8),sash,chest);M(G.cone(.04,.09,10),mat('#e2b04a',{metalness:.3,roughness:.45}),chest,[dx,-l-.04,.29]);}
  if(o.pouch){M(G.sph(.085,16,12),leather,chest,[-.2,-.11,.13],[0,0,0],[1,1.15,.7]);M(G.tor(.045,.012),mat('#e2c07a'),chest,[-.2,-.02,.13],[Math.PI/2,0,0]);}
  M(G.tor(.11,.028,10,28),trim,chest,[0,.575,.012],[Math.PI/2+.22,0,0],[1,.85,1]);
  M(G.cyl(.085,.1,.16,18),skin,chest,[0,.64,0]);
  // ---- head
  const head=group(chest,[0,.9,0]);
  M(headGeo(),skin,head);
  for(const s of [-1,1]){const e=group(head,[s*.3,-.01,-.01]);M(G.sph(.07,18,14),skin,e,[0,0,0],[0,s*.35,0],[.42,1.05,.8]);M(G.tor(.035,.012,8,18,4.2),mat(o.skinD||'#b7704a'),e,[s*.022,0,0],[0,s*Math.PI/2,-.9]);}
  const eyeW=std('#fbf6ee',{roughness:.25,rim:.3});const irisM=std('#ffffff',{map:irisTex(o.iris||'#7a4418'),roughness:.15,rim:0,emissive:'#ffffff',emissiveMap:irisTex(o.iris||'#7a4418'),emissiveIntensity:.16});
  const lidM=std(o.skin,{roughness:.55,side:THREE.DoubleSide});
  const eyes=[-1,1].map(s=>{const e=group(head,[s*.108,.035,.222]);
    M(G.sph(.086,28,20),eyeW,e,[0,0,0],[0,0,0],[1,1,1],false);
    const iris=group(e);M(irisCap(.0875),irisM,iris,[0,0,0],[0,0,0],[1,1,1],false);
    const up=group(e);M(new THREE.SphereGeometry(.093,28,10,0,Math.PI*2,0,Math.PI/2),lidM,up);
    M(G.tor(.094,.0075,6,28,Math.PI),dark,up,[0,0,0],[Math.PI/2,0,0],[1,1,1],false);
    const dn=group(e);M(new THREE.SphereGeometry(.092,28,8,0,Math.PI*2,Math.PI/2,Math.PI/2),lidM,dn);
    return {e,iris,up,dn};});
  const brows=[-1,1].map(s=>{const b=group(head,[s*.118,.15,.268]);M(taper([[-s*.07,-.008,.012],[0,.024,.022],[s*.078,-.004,-.022]],o.long?.026:.022,.008,14,8),hair,b);
    if(o.long)for(let i=0;i<12;i++){const u=i/11;M(G.cone(.012,.055,5),hair,b,[s*(-.06+u*.14),.012-u*u*.03,.022-u*u*.03],[.4,0,-s*(1.2+u*.9)]);}return b;});
  // nose
  const before=head.children.length;
  M(taper([[0,.05,.27],[0,-.02,.315],[0,-.065,.345]],.028,.052,12,14),skin,head);M(G.sph(.056,20,16),skin,head,[0,-.068,.343]);
  for(const s of [-1,1]) M(G.sph(.033,14,12),skin,head,[s*.045,-.078,.317]);
  head.children.slice(before).forEach(ch=>ch.userData.face=true);
  // mouth: dark opening, teeth, tongue, two lips
  const mouth=group(head,[0,-.158,.283]);
  const hole=M(G.sph(.062,24,16),mat('#3d0b0b',{roughness:1}),mouth,[0,0,-.014],[0,0,0],[1,.1,.4],false);
  const teeth=M(G.box(.078,.02,.012),mat('#fff8ea',{roughness:.3}),mouth,[0,0,.008],[0,0,0],[1,1,1],false);
  const tongue=M(G.sph(.035,16,12),mat('#c2504e',{roughness:.5}),mouth,[0,0,0],[0,0,0],[1.2,.45,.5],false);
  const lipM=mat(o.lip||'#a8503f',{roughness:.45});
  const lipU=group(mouth),lipD=group(mouth);
  const lipUm=M(taper([[-.064,0,-.012],[-.03,.012,.008],[0,.006,.014],[.03,.012,.008],[.064,0,-.012]],.011,.011,20,8),lipM,lipU);
  const lipDm=M(taper([[-.062,0,-.012],[0,-.006,.014],[.062,0,-.012]],.015,.015,20,8),lipM,lipD);
  if(!F){
  // moustache
  if(!o.noFace)for(const s of [-1,1]){M(taper([[s*.006,-.108,.34],[s*.07,-.132,.325],[s*.128,-.176,.262],[s*.16,-.168,.222]],.03,.006,18,10),hair,head);
    for(let i=0;i<9;i++){const u=i/9;M(G.cone(.014,.06,5),hair,head,[s*(.02+u*.11),-.125-u*u*.05,.338-u*u*.09],[0,0,-s*(2.2+u*.3)]);}}
  // beard made of hundreds of small locks
  {const list=[],v=new THREE.Vector3();const n=o.long?950:620;
   while(list.length<n){const a=(rnd()*2-1)*1.75,y=-.1-rnd()*.22;const rr=Math.sqrt(Math.max(.012,R*R-y*y))*(1-.2*(y/R)**2);const x=Math.sin(a)*rr,z=Math.cos(a)*rr*.97;
     if(Math.abs(x)<.085&&y>-.212)continue; if(y>-.15&&Math.abs(a)<.75)continue;
     const k=.75+rnd()*.6;list.push({p:[x*1.04,y*1.06-.012,z*1.04],r:[-.25-rnd()*.2,a,(rnd()-.5)*.7-x*.9],s:[k,k,k]});}
   const lock=G.cap(.017,.06,3,7);inst(head,lock,hair,list,true);
   M(new THREE.SphereGeometry(R*1.0,32,16,Math.PI*.02,Math.PI*.96,Math.PI*.72,Math.PI*.2),hair,head,[0,-.005,.004],[0,0,0],[.97,1.08,1.0]);
   if(o.long){const l2=[];for(let i=0;i<800;i++){const u=rnd(),a=rnd()*6.283,w=(1-u*.82)*.17*Math.sqrt(rnd());l2.push({p:[Math.cos(a)*w*1.15,-.28-u*.36,.19+Math.sin(a)*w*.55-u*.015],r:[-.1+(rnd()-.5)*.4,0,(rnd()-.5)*.5-Math.cos(a)*w],s:1+rnd()*.5});}inst(head,lock,hair,l2,true);M(G.cone(.14,.34,20),hair,head,[0,-.43,.17],[Math.PI-.05,0,0],[1,1,.55]);}
  }
  }
  // hair at the back
  M(new THREE.SphereGeometry(R*1.035,32,20,Math.PI*.95,Math.PI*1.1,Math.PI*.3,Math.PI*.42),hair,head,[0,0,0],[0,0,0],[1,1.08,1]);
  if(F){ // head covering: hood open at the face, drape over shoulders
    const cov=std(o.turban,{roughness:.9,side:THREE.DoubleSide,map:T.cloth(o.turban,o.turbanM||o.turban,6,4,'stripe')});
    M(new THREE.SphereGeometry(R*1.14,48,30,Math.PI*.8,Math.PI*1.4,0,Math.PI*.78),cov,head,[0,.005,-.012],[0,0,0],[1,1.1,1.04]);
    M(new THREE.SphereGeometry(R*1.14,32,14,Math.PI*.2,Math.PI*.6,0,Math.PI*.3),cov,head,[0,.005,-.012],[0,0,0],[1,1.1,1.04]);
    M(G.lathe([[.43,-.62],[.36,-.45],[.27,-.3],[.21,-.2],[.2,-.14]],48),cov,head,[0,-.02,-.05],[0,0,0],[1,1,.86]);
  } else {
  // turban: many wrapped bands
  for(let k=0;k<9;k++){const u=k/8,r=(.318-u*u*.17)*(o.big?1.12:1);M(G.tor(r,.05-u*.008,12,48),k%3===1?turb2:turb,head,[0,.155+u*(o.big?.27:.23),-.02],[Math.PI/2-.2+Math.sin(k*2.4)*.13,Math.cos(k*1.9)*.14,k*.7]);}
  M(G.sph(.2*(o.big?1.2:1),28,18),turb,head,[0,.34,-.035],[0,0,0],[1,.78,1]);
  M(taper([[.14,.2,-.26],[.2,-.02,-.33],[.16,-.28,-.31],[.19,-.52,-.3]],.085,.05,20,10),turb,head,[0,0,0],[0,0,0],[1,1,1]);
  }
  if(o.gem){M(G.tor(.045,.012),mat('#e8b93a',{metalness:.7,roughness:.3}),head,[0,.215,.315],[-.25,0,0]);M(new THREE.OctahedronGeometry(.038,1),mat(o.gem,{roughness:.1,metalness:.3,emissive:o.gem,emissiveIntensity:.25}),head,[0,.215,.322]);
    if(o.feather){const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(-.09,.17,0,.38);s.quadraticCurveTo(.09,.17,0,0);M(new THREE.ShapeGeometry(s,16),mat('#fbf3df',{side:THREE.DoubleSide,emissive:'#3a3526'}),head,[0,.24,.3],[-.2,0,.08]);}}
  // tear and sweat drop for emotion
  const drop=std('#bfe8ff',{roughness:.05,transparent:true,opacity:.85,emissive:'#6fb8e8',emissiveIntensity:.35});
  const tear=M(G.sph(.022,12,10),drop,head,[.13,-.07,.3],[0,0,0],[1,1.35,.8],false),sweat=M(G.lathe([[0,.085],[.018,.05],[.034,.005],[.024,-.022],[0,-.032]],14),drop,head,[-.25,.11,.2],[0,0,.25],[1,1,1],false);
  tear.visible=sweat.visible=false;
  // out of respect some figures have no face at all: every feature is removed and light covers it
  if(o.noFace){
    const keep=new Set();eyes.forEach(e=>keep.add(e.e));brows.forEach(b=>keep.add(b));keep.add(mouth);keep.add(tear);
    head.children.filter(ch=>keep.has(ch)||(ch.isMesh&&ch.userData.face)).forEach(ch=>head.remove(ch));
    M(new THREE.SphereGeometry(1,40,28),new THREE.MeshBasicMaterial({color:'#e9cf98',fog:false}),head,[0,-.035,.17],[0,0,0],[.238,.25,.18],false);
    const veil=new THREE.Sprite(new THREE.SpriteMaterial({map:veilTex(),transparent:true,depthWrite:false,fog:false}));
    veil.position.set(0,-.035,.37);veil.scale.set(.56,.6,1);head.add(veil);
  }
  // arms
  const arms=[-1,1].map(s=>{const sh=group(chest,[s*.285,.44,0]);
    M(G.sph(.098,18,14),vest,sh);M(taper([[0,0,0],[s*.008,-.2,0],[0,-.4,0]],.092,.078,10,14),tunic,sh);
    const el=group(sh,[0,-.4,0]);M(G.sph(.08,16,12),tunic,el);M(G.lathe([[.098,-.33],[.09,-.24],[.078,0]],24),tunic,el);M(G.tor(.097,.016,10,28),trim,el,[0,-.33,0],[Math.PI/2,0,0]);
    M(G.cyl(.052,.048,.14,12),skin,el,[0,-.34,0]);const h=group(el,[0,-.445,0]);hand(h,skin,s);return {sh,el,hand:h,s};});
  root.userData={body,skirt,chest,head,eyes,brows,mouth,hole,teeth,tongue,lipU,lipD,lipUm,lipDm,arms,legs,tear,sweat};
  return root;
}
// pose: aL/aR=[swing forward, out to side, elbow bend, twist in]; brow>0 worried, <0 firm; smile -1..1
let _veil;
function veilTex(){
  if(_veil)return _veil;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  const g=x.createRadialGradient(128,128,0,128,128,128);
  for(const [at,col] of [[0,'rgba(250,236,204,1)'],[.6,'rgba(240,218,170,1)'],[.76,'rgba(236,200,128,.7)'],[1,'rgba(230,185,100,0)']]) g.addColorStop(at,col);
  x.fillStyle=g;x.fillRect(0,0,256,256);_veil=new THREE.CanvasTexture(c);_veil.colorSpace=THREE.SRGBColorSpace;return _veil;
}
export function pose(c,p,t,seed=0){
  const u=c.userData;let {aL=[0,.14,.18,0],aR=[0,.14,.18,0],head=[0,0,0],brow=0,browY=0,talk=0,lean=0,sit=0,walk=0,phase=0,eye=1,look=[0,0],smile,wide=0,tear=0,sweat=0}=p;
  if(smile===undefined)smile=brow>.45?-.7:brow<-.35?-.25:.55;
  const br=Math.sin(t*1.7+seed)*.006;
  u.body.position.y=br-sit*.5+walk*Math.abs(Math.sin(phase))*.05;u.body.rotation.z=walk*Math.sin(phase)*.03;
  u.skirt.scale.set(1+sit*.45,1-sit*.45,1+sit*.45);u.skirt.position.y=sit*.55;
  u.chest.rotation.x=lean;u.chest.scale.y=1+Math.sin(t*1.7+seed)*.006;
  u.head.rotation.set(head[0]+Math.sin(t*.9+seed)*.025+talk*.035*Math.sin(t*5),head[1]+Math.sin(t*.6+seed*2)*.04,head[2]+Math.sin(t*.45+seed)*.015);
  [aL,aR].forEach((a,i)=>{const A=u.arms[i],s=A.s;const sw=walk*Math.sin(phase)*.5*-s;
    A.sh.rotation.set(-a[0]+sw,0,s*a[1],'ZXY');A.el.rotation.set(-a[2],0,-s*(a[3]||0),'ZXY');A.hand.rotation.set(-.1-talk*.15,0,Math.sin(t*2.3+seed+i)*.07);});
  const blink=((t+seed*1.3)%3.4)<.14?1:((t+seed*1.3)%3.4)<.2?.5:0;
  const open=clamp(eye,0,1.2);const close=Math.max(blink,1-open);
  u.eyes.forEach((e)=>{e.up.rotation.x=(-.72-browY*.22-wide*.4+Math.max(0,brow)*.05+Math.max(0,-brow)*.2)*(1-close)+.32*close;
    e.dn.rotation.x=.82+wide*.2-Math.max(0,smile)*.26*(1-wide)-close*.62;e.iris.rotation.set(-look[1]*.3+Math.sin(t*.7+seed)*.02,look[0]*.35+Math.sin(t*1.1+seed)*.025,0);});
  u.brows.forEach((b,i)=>{const s=i?1:-1;b.rotation.z=s*brow*-.34;b.position.y=.15+browY*.045+Math.max(0,brow)*.012+wide*.03-Math.max(0,-brow)*.014;});
  const o=clamp(talk*1.6+wide*.5);
  u.hole.scale.set(1-o*.18,.08+o*.95,.4);u.hole.position.y=-o*.024;
  u.teeth.visible=o>.12;u.teeth.position.y=.004+o*.022;u.tongue.visible=o>.25;u.tongue.position.y=-.02-o*.038;
  u.lipU.position.y=o*.024+.003;u.lipD.position.y=-o*.062-.006;
  const curve=smile*(1-o*.5);u.lipUm.scale.y=.4;u.lipUm.rotation.z=0;
  u.lipU.scale.x=u.lipD.scale.x=1+Math.max(0,curve)*.22-o*.12;
  // bend the lips into a smile or a frown
  [u.lipUm,u.lipDm].forEach(m=>{const g=m.geometry;const base=g.userData.base||(g.userData.base=g.attributes.position.array.slice());const P=g.attributes.position;
    for(let i=0;i<P.count;i++){const x=base[i*3];P.setY(i,base[i*3+1]+curve*(x*x/.0041)*.03-curve*.008);}P.needsUpdate=true;});
  u.tear.visible=tear>0;if(tear>0){const k=(t*.45)%1;u.tear.position.set(.135+k*.012,-.045-k*.15,.292-k*.01);u.tear.scale.set(tear,tear*1.35,tear*.8);}
  u.sweat.visible=sweat>0;if(sweat>0){const k=(t*.8)%1;u.sweat.position.set(-.255,.14-k*.14,.2);u.sweat.scale.setScalar(sweat*(1-k*.3));}
  u.legs.forEach((l,i)=>{const ph=phase+i*Math.PI;l.hip.rotation.x=walk*Math.sin(ph)*.42-sit*1.45;l.foot.rotation.x=-walk*Math.sin(ph)*.3+sit*1.3;l.hip.position.y=.86+walk*Math.max(0,Math.cos(ph))*.05-sit*.05;l.hip.visible=sit<.5;});
}

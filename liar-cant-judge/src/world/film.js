// Timeline, people, props and the camera. Every time here comes from the voiceover (beats.json),
// and update(t) depends only on t, so frames can be rendered in any order.
import * as THREE from 'three';
import {T,M,G,V,group,mat,std,kf,prog,clamp,lerp,rnd,reseed,taper,U} from './util';
import {makeEnv} from './env';
import {makeChar,pose} from './chars';
import {Y,land,roundCity,throneHall,courthouse,kufa,cell,motherRoom,makeScales} from './places';
import {makeCoins,makeBag,makeRoll,sparkles} from './props';
import B from '../beats.json';
import env from '../env.json';

const S=(id)=>B[id][0],E=(id)=>B[id][1];
export const DUR=204.4;
const PI=Math.PI;
// moments where the camera jumps to another place (each is hidden by a transition in Video.jsx)
export const CUTS=[
  [77.45,'bars'],[88.75,'flash'],[129.75,'bars'],[150.45,'flash'],[160.75,'black'],[167.7,'flash'],
  [173.85,'black'],[177.55,'dust'],[186.0,'flash'],[192.45,'flash'],
];
export const shotIndex=(t)=>CUTS.filter(c=>t>=c[0]).length;

export function buildFilm(){
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(50,9/16,.1,1400);
  const sky=makeEnv(scene);
  const ld=land(scene),city=roundCity(scene),hall=throneHall(scene),court=courthouse(scene),kf_=kufa(scene),jail=cell(scene),home=motherRoom(scene);

  // ================================================================= people
  const add=(o)=>{const p=makeChar(o);scene.add(p);return p;};
  const imamLook={noFace:true,skin:'#d9a374',iris:'#5a3a1a',tunic:'#f4ecd6',tunicM:'#c9b47a',vest:'#1f5f4a',vestM:'#d9c27a',vestK:'diamond',coat:true,sash:'#c9a227',turban:'#fbf7ea',turban2:'#efe6cc',long:true};
  const imam=add({...imamLook,seed:11,hair:'#b9b3a8'});
  const young=add({...imamLook,seed:11,hair:'#3a2a1e',long:false});
  const caliph=add({seed:5,skin:'#c98f62',iris:'#3a2410',tunic:'#1d1a24',tunicM:'#b98a32',vest:'#17121c',vestM:'#e9bc4c',vestK:'paisley',coat:true,sash:'#c9962f',turban:'#1c1824',turban2:'#2c2436',turbanM:'#e9b44c',trim:'#e0ac3a',hair:'#1f140c',gem:'#e8283c',feather:true,big:true});
  const rabi=add({seed:8,skin:'#b87a4e',tunic:'#d9cfb8',tunicM:'#8a7a5a',vest:'#2a2436',vestM:'#d9a441',sash:'#8f2224',turban:'#2a2436',turban2:'#d9a441',hair:'#2a1a10'});
  const guardLook=(i)=>({seed:40+i,skin:['#c98a5a','#a86c42','#dca777','#8c5732'][i%4],tunic:'#4a4458',tunicM:'#2a2436',vest:'#1c1826',vestM:'#c9962f',vestK:'diamond',sash:'#a8231a',turban:'#1c1826',turban2:'#a8231a',hair:'#1f130a'});
  const spear=(x,z)=>{const sp=group(scene,[x,Y,z]);const wood=mat('#6a4020');M(G.cyl(.03,.03,3.1,8),wood,sp,[0,1.55,0]);M(G.cone(.09,.36,8),mat('#dfe4ea',{metalness:.85,roughness:.25}),sp,[0,3.27,0]);M(G.sph(.06,8,6),mat('#e8b843',{metalness:.7,roughness:.3}),sp,[0,3.08,0]);return sp;};
  const guards=[[3.2,-3.5],[3.2,3.5],[-1.6,-3.5],[-1.6,3.5]].map(([x,z],i)=>{const p=add(guardLook(i));p.position.set(x,Y,z);p.rotation.y=z<0?0:PI;p.userData.spear=spear(x+.55,z*1.02);return p;});
  const escort=add(guardLook(2));
  const governor=add({seed:14,skin:'#c2855a',tunic:'#f2ecdc',tunicM:'#b98a48',vest:'#7a2a1c',vestM:'#f0d58a',coat:true,sash:'#1f7a68',turban:'#f4f0e4',turban2:'#8f2224',hair:'#2a1a10',gem:'#2fbf8a',big:true});
  const govGuards=[0,1].map(i=>add({...guardLook(i+1),vest:'#7a2a1c',turban:'#f4ead2'}));
  const mother=add({seed:31,female:true,skin:'#cf9a70',iris:'#4a2a14',hair:'#cfc8ba',lip:'#9a4a3a',tunic:'#5a4a7a',tunicM:'#8a7ab0',vest:'#3a2f56',vestM:'#a895c8',sash:'#6a5a8a',turban:'#e6dccb',turbanM:'#b9a98e'});
  mother.scale.setScalar(.95);
  const greedy=add({seed:21,skin:'#dca777',tunic:'#f4ead2',tunicM:'#a98a5a',vest:'#c2642a',vestM:'#fbe3a0',sash:'#2f7d86',turban:'#d9a441',turban2:'#f4ead2',hair:'#4a2e1c'});
  const folk=[['#2a5f9e','#d8e8ff','#2f7d86'],['#8f2224','#f0c254','#f6efdd'],['#3c7a4a','#f0d58a','#7a2e8a']].map((k,i)=>{const p=add({seed:50+i,skin:['#a86c42','#dca777','#c98a5a'][i],tunic:'#efe2c2',tunicM:'#a98a5a',vest:k[0],vestM:k[1],sash:k[1],turban:k[2],turban2:'#f4ead2',hair:'#2a1a10'});p.scale.setScalar(.92);return p;});
  const tug=['#c2302c','#1d6b9a','#2f8a4a','#8a3a8a'].map((k,i)=>add({seed:61+i,skin:['#c98a5a','#dca777','#a86c42','#d9a374'][i],tunic:'#efe2c2',tunicM:'#b98a48',vest:k,vestM:'#f0d58a',sash:'#e0a52e',turban:['#f6efdd','#d9a441','#f4ead2','#2f7d86'][i],turban2:k,hair:['#2a1a10','#4a2e1c','#1a100a','#3a2416'][i],big:i%2===0}));

  // ================================================================= props
  const gold=mat('#f2c24a',{metalness:.7,roughness:.28,emissive:'#4a3000'});
  // the post being offered: a golden seal and decree on a velvet cushion
  const post=group(scene);M(G.box(.62,.16,.5),mat('#7a1430',{roughness:.9}),post);M(G.tor(.34,.022,8,32),gold,post,[0,.085,0],[PI/2,0,0],[1,.8,1]);
  M(G.cyl(.14,.16,.09,20),gold,post,[-.1,.14,0]);M(G.lathe([[.001,0],[.07,0],[.04,.1],[.07,.17],[.001,.24]],14),gold,post,[-.1,.18,0]);
  const decree=makeRoll();decree.position.set(.17,.17,0);decree.rotation.y=PI/2;decree.scale.setScalar(.8);post.add(decree);
  const postGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:T.soft('rgba(255,205,90,.75)','rgba(255,170,40,0)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));scene.add(postGlow);
  // an oath, written on a little scroll that snaps in two
  const oath=group(scene);const halves=[-1,1].map(s=>{const h=group(oath);M(G.plane(.42,.62),new THREE.MeshBasicMaterial({map:T.letter(),side:THREE.DoubleSide,fog:false}),h,[s*.21,0,0],[0,0,0],[1,1,1],false);M(G.cyl(.05,.05,.68,10),gold,h,[s*.42,0,0]);return h;});
  const bags=[0,1,2].map(i=>{const b=makeBag();scene.add(b);return b;});
  const coins=makeCoins(scene,90,.075);
  // the book of history
  const book=group(scene);
  {const cover=mat('#6a1c1c',{roughness:.6}),page=std('#ffffff',{map:T.letter(),roughness:.9});
    for(const s of [-1,1]){const h=group(book);M(new THREE.BoxGeometry(2.1,.12,2.9),cover,h,[s*1.07,-.08,0]);M(new THREE.BoxGeometry(1.95,.14,2.7),mat('#e8d6a8'),h,[s*1.0,.03,0]);M(G.plane(1.93,2.68),page,h,[s*1.0,.105,0],[-PI/2,0,0],[1,1,1],false);for(const z of [-1.25,1.25])M(G.box(.3,.04,.3),gold,h,[s*1.9,-.01,z]);h.rotation.z=s*.13;}
    M(G.cyl(.09,.09,2.9,10),cover,book,[0,-.1,0],[PI/2,0,0]);}
  const leaf=group(book,[0,.16,0]);M(G.plane(1.92,2.66),std('#ffffff',{map:T.letter(),side:THREE.DoubleSide}),leaf,[.96,0,0],[-PI/2,0,0],[1,1,1],false);
  book.position.set(-3,Y+25,0);book.rotation.set(.0,PI/2,0);book.scale.setScalar(1.15);
  // the summons flying to Kufa
  const summons=makeRoll();summons.scale.setScalar(2.4);scene.add(summons);
  const trail=sparkles(scene,160,'#ffd36a',.55);
  // power, wealth, palace
  const crown=group(scene);M(G.cyl(.34,.3,.22,24,true),mat('#f2c24a',{metalness:.7,roughness:.25,side:THREE.DoubleSide,emissive:'#4a3000'}),crown);for(let i=0;i<8;i++){const a=i*.785;M(G.cone(.07,.24,8),gold,crown,[Math.cos(a)*.32,.22,Math.sin(a)*.32]);M(G.sph(.045,8,6),mat(i%2?'#e8283c':'#1fbf7a',{roughness:.1}),crown,[Math.cos(a)*.33,.0,Math.sin(a)*.33]);}
  const wealth=group(scene);{const b=makeBag();wealth.add(b);b.position.y=-.45;for(let i=0;i<14;i++)M(G.cyl(.09,.09,.03,14),gold,wealth,[Math.cos(i*2.4)*(.25+(i%3)*.08),-.45+(i%4)*.03,Math.sin(i*2.4)*(.25+(i%3)*.08)]);}
  const mini=group(scene);M(G.box(.75,.42,.55),mat('#f6e6c4'),mini);M(new THREE.SphereGeometry(.22,20,12,0,PI*2,0,PI/2),mat('#1f9a78',{metalness:.45,roughness:.25,emissive:'#0c3a2c'}),mini,[0,.26,0],[0,0,0],[1,1.35,1]);
  for(const s of [-1,1]){M(G.cyl(.06,.07,.8,10),mat('#f6e6c4'),mini,[s*.46,.18,0]);M(G.cone(.1,.22,10),gold,mini,[s*.46,.68,0]);}M(G.cone(.04,.2,8),gold,mini,[0,.66,0]);M(G.box(.18,.26,.02),mat('#5a3418'),mini,[0,-.08,.29]);
  const icons=[crown,wealth,mini];
  const sparks=sparkles(scene,200,'#ffd36a',.12),motes=sparkles(scene,300,'#ffe2a0',.06),petals=sparkles(scene,200,'#fff1c8',.09);
  // scales of justice seen in the cell
  const mizan=makeScales();scene.add(mizan);mizan.position.set(193,Y+3.55,0);mizan.scale.setScalar(.95);
  const mizGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:T.soft('rgba(255,230,160,.8)','rgba(255,200,90,0)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));scene.add(mizGlow);mizGlow.position.set(193.2,Y+5,0);
  const warm=new THREE.PointLight('#ffb448',0,13,1.5),key=new THREE.PointLight('#ffe0b0',0,11,1.4);scene.add(warm,key);
  reseed(123);const R=Array.from({length:2000},()=>rnd());

  // ================================================================= where people are
  const span=(t,a,b,r=.3)=>prog(t,a,a+r)*(1-prog(t,b-r,b));
  const inside=(t,a,b)=>t>=a&&t<b;
  // caliph rises to his feet in these windows
  const stands=[[8.55,18.9],[50.9,57.6],[98.75,110.5],[127.2,129.75],[157.3,160.7]];
  const standK=(t)=>Math.max(0,...stands.map(([a,b])=>span(t,a,b,.45)));
  const caliphPos=(t)=>{const k=standK(t);return V(lerp(9.75,8.5,k),Y+.66+lerp(.1,0,k),0);};
  const caliphHead=(t)=>{const p=caliphPos(t);return V(p.x-.05,p.y+1.96-(1-standK(t))*.5,0);};
  const imamHome=V(1.5,Y,0),imamHead=V(1.55,Y+1.93,0);
  const rabiP=V(4.7,Y,-2.05);
  const rollAt=(t)=>{const u=clamp((t-32.0)/3.0),k=u*u*(3-2*u);return V(lerp(-41,-190,k),Y+2.6+Math.sin(u*PI)*13,lerp(.6,1.2,k));};

  // ================================================================= camera
  const C=(dx,dy,dz)=>(t)=>{const h=caliphHead(t);return [h.x+dx,h.y+dy,h.z+dz];};
  const I=(x,y,z)=>[imamHead.x+x,imamHead.y+y,z];
  const Cu=(t)=>{const h=caliphHead(t);return [h.x,h.y-.08,h.z];};
  const Iu=[1.55,Y+1.86,0];
  const RL=(dx,dy,dz)=>(t)=>{const p=rollAt(t);return [p.x+dx,p.y+dy,p.z+dz];};
  const y=(v)=>Y+v;
  const SHOTS=[
    [ // 0: the offer, the city, Kufa, round one
      [0,[-44,y(40),17],[2,y(3),0],50],
      [1.45,[-6.8,y(5.2),2.9],[6.5,y(1.9),0],50],
      [3.4,[1.2,y(3.0),2.0],[7,y(2.1),-.1],42],
      [5.5,[2.0,y(2.85),1.8],[7.8,y(2.15),0],40],
      [6.5,I(3.0,.32,1.5),Iu,36],
      [7.95,I(2.45,.22,1.2),Iu,33],
      [9.0,C(-3.6,-.75,-1.35),Cu,39],
      [10.4,C(-2.9,-.5,-1.0),Cu,35],
      [11.9,C(-2.55,-.42,-.85),Cu,31],
      [13.2,I(3.1,.28,1.7),Iu,35],
      [15.3,I(2.2,.1,.85),[1.55,y(1.93),0],28],
      [16.5,[-3.6,y(3.9),2.5],[6.6,y(2.0),0],46],
      [18.0,[-5.2,y(4.7),2.7],[7,y(2.0),0],46],
      [19.9,[-14,y(29),4],[-3,y(24.6),0],48],
      [21.0,[-9.6,y(28.8),1.6],[-3,y(24.8),0],40],
      [22.5,C(-3.1,.3,1.35),Cu,38],
      [23.7,C(-2.7,.15,1.0),Cu,34],
      [25.4,[-40,y(50),38],[0,y(1),0],52],
      [26.7,[-24,y(62),34],[-6,y(1),-5],52],
      [28.6,[-28.5,y(7),4.6],[-44,y(1.5),-.5],48],
      [31.3,[-35.6,y(3.3),2.2],[-45,y(1.75),-.4],42],
      [32.3,RL(6,1.6,3.2),RL(0,0,0),46],
      [33.6,RL(5.5,3.0,2.6),RL(-1,-.3,0),50],
      [35.4,[-183.6,y(3.2),2.6],[-193.4,y(1.85),0],44],
      [38.3,[-188.4,y(2.5),1.5],[-193.6,y(1.9),0],37],
      [39.4,[-183.6,y(3.1),-1.4],[-192,y(1.7),.8],50],
      [41.5,[-185,y(2.7),.5],[-193.4,y(2.75),0],48],
      [43.9,[-185.6,y(3.0),.3],[-193.4,y(2.85),0],48],
      [45.0,[-96,y(40),20],[-20,y(0),0],55],
      [46.4,[-5.6,y(4.3),2.9],[6.5,y(1.9),0],48],
      [47.85,C(-3.0,-.25,-1.3),Cu,37],
      [49.5,C(-2.8,-.2,-1.15),Cu,35],
      [49.95,I(2.5,.18,1.1),Iu,32],
      [50.95,I(2.35,.16,1.0),Iu,31],
      [52.1,C(-3.2,-.85,-1.4),Cu,39],
      [54.6,C(-2.6,-.7,-1.05),Cu,33],
      [55.9,I(3.0,-.4,1.55),[1.55,y(2.0),0],39],
      [59.5,I(2.35,-.3,1.15),[1.55,y(2.03),0],33],
      [61.25,[5.0,y(2.35),2.0],[4.7,y(1.85),-2.05],36],
      [65.7,[5.0,y(2.2),1.2],[4.7,y(1.9),-2.05],32],
      [66.9,I(2.9,.35,2.0),[1.6,y(1.85),-.2],38],
      [72.6,I(2.2,.15,1.2),Iu,32],
      [73.45,[-5.4,y(3.8),1.6],[6,y(1.75),-.7],46],
      [74.8,C(-3.2,.15,1.6),C(0,-.2,.1),40],
      [77.45,C(-2.9,.1,1.4),C(0,-.2,.1),37],
    ],
    [ // 1: first night in prison
      [77.45,[186.3,y(3.7),1.7],[191.2,y(1.35),0],52],
      [79.6,[187.4,y(2.6),1.1],[191.2,y(1.45),0],43],
      [81.8,[188.3,y(2.05),.6],[191.2,y(1.55),0],38],
      [83.5,[188.3,y(2.0),-.3],[191.2,y(1.6),0],37],
      [85.2,[188.8,y(1.8),-.6],[191.2,y(1.55),0],34],
      [86.7,[193.2,y(3.1),-1.9],[188.8,y(1.5),0],48],
      [88.75,[192.6,y(2.8),-1.6],[187,y(1.6),0],48],
    ],
    [ // 2: round two, the trap, checkmate
      [88.75,[-7.2,y(4.7),-2.4],[5,y(1.7),0],48],
      [90.2,C(-3.2,-.05,-1.45),Cu,39],
      [92.8,C(-2.8,-.05,-1.2),Cu,35],
      [93.65,I(2.8,.28,1.5),Iu,36],
      [98.2,I(2.3,.2,1.15),Iu,32],
      [98.9,C(-3.0,-.8,-1.2),Cu,37],
      [100.5,C(-2.55,-.65,-.95),Cu,32],
      [101.3,[-7,y(5.4),3.0],[5,y(1.5),0],50],
      [102.8,[-6,y(5.0),-1.2],[6,y(1.5),0],50],
      [103.3,[3.9,y(2.5),-.8],[3.2,y(1.85),-3.5],44],
      [104.8,[3.4,y(2.4),-1.0],[3.1,y(1.85),-3.5],42],
      [105.6,I(2.4,-.12,.95),Iu,34],
      [107.9,I(1.95,.02,.62),[1.55,y(1.98),0],27],
      [108.8,I(3.0,.38,1.7),[1.55,y(2.05),0],40],
      [111.2,I(2.75,.3,1.5),[1.55,y(2.05),0],38],
      [115.6,I(2.45,.2,1.1),[1.55,y(2.05),0],36],
      [116.8,C(-3.2,.05,-1.4),C(0,.2,0),39],
      [117.7,I(2.8,.12,-1.35),[1.55,y(2.05),0],38],
      [121.0,I(2.45,.14,-1.05),[1.55,y(2.05),0],35],
      [123.3,I(2.2,.14,-.95),[1.55,y(2.05),0],32],
      [124.35,[5.35,y(2.75),-1.5],[6.9,y(1.0),-2.7],38],
      [126.2,[5.85,y(2.05),-1.85],[6.82,y(1.02),-2.75],33],
      [127.5,C(-3.4,.2,1.45),Cu,40],
      [129.75,[2.0,y(3.3),1.9],[6.5,y(2.0),0],46],
    ],
    [ // 3: why the cell, and the hadith
      [129.75,[186.9,y(3.0),-1.6],[191.2,y(1.6),0],47],
      [131.5,[188.2,y(2.35),-.9],[191.2,y(1.65),0],39],
      [132.8,[189.1,y(2.75),1.0],[199,y(3.0),-.4],46],
      [135.4,[190.6,y(2.95),.55],[204,y(3.6),-.2],42],
      [137.3,[188.9,y(2.4),1.1],[192.6,y(1.75),-.4],40],
      [139.6,[188.7,y(2.05),.8],[192.2,y(1.6),-.1],36],
      [141.8,[188.1,y(2.5),.5],[191.2,y(1.7),0],40],
      [143.2,[188.2,y(4.2),.6],[192,y(3.8),0],48],
      [145.4,[188,y(15),3],[196,y(27),-2],55],
      [150.45,[186,y(22),6],[198,y(40),-4],55],
    ],
    [ // 4: joy and anger
      [150.45,I(2.95,.4,1.55),Iu,40],
      [153.1,I(2.4,.22,1.15),Iu,34],
      [154.6,C(-3.0,.05,-1.3),Cu,36],
      [156.4,C(-2.8,.0,-1.15),Cu,34],
      [157.7,C(-2.9,-.55,-1.1),Cu,33],
      [158.35,C(-2.8,-.5,-1.05),Cu,32],
      [159.3,I(2.5,.16,1.2),Iu,34],
      [160.75,I(2.15,.14,1.0),Iu,30],
    ],
    [ // 5: what he really feared
      [160.75,[187.1,y(2.9),1.7],[191.2,y(1.4),0],45],
      [163.0,[188.4,y(1.95),.9],[191.2,y(1.55),0],36],
      [165.0,[187.4,y(2.2),.6],[192,y(2.9),0],52],
      [167.7,[185.8,y(3.3),.5],[192.6,y(3.6),0],60],
    ],
    [ // 6: years earlier, in Kufa
      [167.7,[-181.2,y(4.6),3.9],[-187.6,y(1.5),0],46],
      [170.2,[-182.6,y(3.1),2.7],[-187.8,y(1.7),0],42],
      [171.3,[-186.9,y(2.2),1.5],[-189.2,y(1.93),0],40],
      [172.7,[-187.3,y(2.12),1.2],[-189.2,y(1.93),0],35],
      [173.85,[-187.0,y(3.5),4.8],[-188.4,y(1.5),0],44],
    ],
    [ // 7: one hundred and ten lashes (never shown)
      [173.85,[190.3,y(3.0),.2],[188.4,y(.4),-2.6],42],
      [175.6,[189.7,y(2.3),-.5],[188.45,y(.3),-2.6],38],
      [177.55,[189.3,y(1.9),-.9],[188.5,y(.3),-2.65],36],
    ],
    [ // 8: his mother
      [177.55,[-183.8,y(3.2),47.2],[-192.4,y(1.3),44.4],46],
      [180.2,[-187.4,y(2.2),46.3],[-192.4,y(1.4),44.7],40],
      [183.0,[-189.2,y(1.85),45.7],[-192.4,y(1.45),45],34],
      [186.0,[-189.7,y(1.8),45.4],[-192.4,y(1.5),45],30],
    ],
    [ // 9: fighting for the seat, and fighting to refuse it
      [186.0,[-32.5,y(4.4),1.8],[-45,y(1.6),0],48],
      [188.7,[-34.5,y(3.4),.8],[-45,y(1.7),0],44],
      [189.8,[-34.2,y(2.9),-1.3],[-42,y(1.75),0],42],
      [192.45,[-32.6,y(2.4),-1.0],[-37.6,y(1.95),0],36],
    ],
    [ // 10: what history calls him
      [192.45,C(-3.2,.1,1.3),Cu,37],
      [194.5,C(-2.75,.0,1.1),Cu,33],
      [195.5,I(2.2,.0,1.05),Iu,33],
      [197.3,I(2.35,.06,1.1),Iu,32],
      [199.6,[-20,y(27),10],[4,y(5),0],50],
      [DUR,[-44,y(44),26],[3,y(3),0],50],
    ],
  ];
  // monotone cubic through the keys of one shot (keys may follow moving things)
  const val=(v,t)=>typeof v==='function'?v(t):v;
  function camAt(t,shot){
    const K=SHOTS[shot];let i=0;while(i<K.length-2&&t>K[i+1][0])i++;
    const k=[Math.max(0,i-1),i,i+1,Math.min(K.length-1,i+2)],tm=k.map(j=>K[j][0]),h=tm[2]-tm[1],u=clamp((t-tm[1])/h);
    const ev=(col)=>{const p=k.map(j=>col===3?[K[j][3]]:val(K[j][col],t));
      return p[1].map((_,a)=>{const d=(x,y)=>tm[y]>tm[x]?(p[y][a]-p[x][a])/(tm[y]-tm[x]):0;
        const d0=d(0,1),d1=d(1,2),d2=d(2,3),m=(x,y)=>x*y<=0?0:2*x*y/(x+y);
        const m1=i===0?d1*.5:m(d0,d1),m2=i===K.length-2?d1*.5:m(d1,d2),u2=u*u,u3=u2*u;
        return (2*u3-3*u2+1)*p[1][a]+(u3-2*u2+u)*h*m1+(-2*u3+3*u2)*p[2][a]+(u3-u2)*h*m2;});};
    return {p:ev(1),q:ev(2),fov:ev(3)[0]};
  }

  const mood=[[0,'holy'],[12,'holy'],[19,'gold'],[25,'bright'],[35,'bright'],[44,'gold'],[47,'holy'],[77.4,'holy'],
    [77.5,'night'],[88.7,'night'],[88.8,'holy'],[98.7,'holy'],[99.1,'sunset'],[105,'holy'],[129.7,'holy'],
    [129.8,'night'],[150.4,'night'],[150.5,'holy'],[157,'holy'],[157.8,'sunset'],[160.7,'holy'],
    [160.8,'night'],[167.65,'night'],[167.75,'gold'],[173.8,'sunset'],[173.9,'night'],[177.5,'night'],[177.6,'night'],[185.9,'night'],
    [186.05,'bright'],[192.4,'gold'],[192.5,'holy'],[197,'gold'],[199.5,'sunset'],[DUR,'sunset']];

  const speaking=(t)=>{for(const id in B){const [a,b,who]=B[id];if(t>=a-.05&&t<b+.05)return who;}return null;};
  const show=(p,v)=>{p.visible=v;if(p.userData.spear)p.userData.spear.visible=v;};
  const down={aL:[0,.13,.14,0],aR:[0,.13,.14,0]};

  return {scene,camera,update(t,shot=shotIndex(t)){
    const {p,q,fov}=camAt(t,shot);
    // the court freezes after "you lie"
    const frozen=inside(t,100.85,105.2);const ta=frozen?100.85:t;
    U.time.value=t;
    const ei=Math.min(env.length-1,Math.floor(t*30)),e=lerp(env[ei]||0,env[Math.min(env.length-1,ei+1)]||0,clamp(t*30-ei));
    const who=speaking(t);const say=(w)=>who===w?e:0;
    const hand=(a,s)=>Math.sin(t*a+s)*.6+Math.sin(t*a*1.73+s*2)*.4;
    let shake=.008;
    for(const [at,len,amp] of [[10.45,.8,.11],[98.9,.9,.14],[129.75,.5,.07],[52.6,.4,.03],[57.85,.4,.03]]) if(t>at&&t<at+len) shake=amp*(1-(t-at)/len);
    if(inside(t,174.3,176.6)){const k=((t-174.3)*3.2)%1;shake=.05*Math.max(0,1-k*4);}
    camera.position.set(p[0]+hand(1.3,0)*shake,p[1]+hand(1.7,2)*shake,p[2]+hand(1.1,4)*shake);
    camera.lookAt(q[0],q[1],q[2]);camera.fov=fov;camera.updateProjectionMatrix();
    const cam=camera.position,focus=V(q[0],q[1],q[2]);
    sky.setMood(mood,t,focus,cam);
    const high=prog(cam.y,Y+9,Y+24);
    const sc=sky.sun.shadow.camera,ext=lerp(13,58,high);if(sc.right!==ext){sc.left=sc.bottom=-ext;sc.right=sc.top=ext;sc.updateProjectionMatrix();}

    // ---------------- which places need drawing
    const near=(x,z,d)=>Math.hypot(cam.x-x,cam.z-z)<d;
    ld.g.visible=true;
    city.g.visible=cam.x>-120&&cam.x<130;
    hall.g.visible=cam.x>-70&&cam.x<50;hall.roof.visible=cam.y<Y+9.2&&cam.x>-12.9&&cam.x<11;
    court.g.visible=cam.x>-110&&cam.x<10;
    kf_.g.visible=cam.x<-60&&!near(-190,45,9);
    jail.g.visible=cam.x>150;jail.roof.visible=cam.y<Y+6.9;
    home.g.visible=near(-190,45,14);
    if(cam.y>Y+12){city.tops.forEach((tp,i)=>tp.rotation.z=0);} else [city.tops,kf_.tops,ld.tops].forEach(l=>l.forEach((tp,i)=>tp.rotation.z=Math.sin(t*1.2+i)*.03));
    kf_.ass.userData.head.rotation.x=Math.sin(t*1.3)*.18+.1;kf_.cml.userData.head.rotation.y=Math.sin(t*.6)*.35;

    // ================================================================= the caliph
    const inHall=hall.g.visible;
    show(caliph,inHall);
    if(inHall){
      const k=standK(t);caliph.position.copy(caliphPos(t));caliph.rotation.y=-PI/2;
      let cp={sit:1-k,aL:[lerp(.45,.1,k),.34,lerp(1.1,.25,k),0],aR:[lerp(.45,.1,k),.34,lerp(1.1,.25,k),0],talk:say('K'),brow:-.15,head:[0,0,0]};
      const set=(o)=>{cp={...cp,...o};};
      if(t<6.2) set({aL:[1.15,.2,.75,0],smile:.8,brow:.05,browY:.5});
      if(inside(t,6.4,8.6)) set({brow:-.5,browY:.7,smile:-.3,wide:.4});
      if(inside(t,8.55,12.4)) set({brow:-1,browY:.1,smile:-.8,aR:[1.45,.38,.35,0],aL:[.2,.45,.9,0],head:[.07,0,0],lean:.1,wide:t>10.3?.55:0,talk:say('K')||(inside(t,10.35,11.8)?.7:0)});
      if(inside(t,15.6,19)) set({brow:.45,browY:.9,smile:-.6,aR:[.35,.3,1.3,0],look:[.3,0],head:[.06,.1,.1]});
      if(inside(t,21.6,25)) set({brow:-.05,smile:.5,browY:.3,aR:[.9+Math.sin(t*2)*.08,.3,1.2,0]});
      if(inside(t,47.6,49.8)) set({brow:-.3,smile:.1,aR:[1.35,.4,.45,0],head:[.05,0,0]});
      if(inside(t,49.8,50.9)) set({brow:-.6,browY:.8,wide:.6,smile:-.4});
      if(inside(t,50.9,57.6)) set({brow:-.95,smile:-.7,aR:t>51.8?[1.05,.85,1.75,0]:[.3,.3,.9,0],lean:.05,head:[.04,0,0]});
      if(inside(t,57.6,61)) set({brow:-.5,browY:.8,wide:.7,smile:-.5});
      if(inside(t,66.9,73.2)) set({brow:-.6,smile:-.4,look:[-.1,0]});
      if(inside(t,73.2,77.5)) set({brow:.25,browY:.5,smile:-.7,wide:.25,sweat:1,aR:[.95,.3,1.6,0],head:[.12,.12,.08]});
      if(inside(t,89.6,93.2)) set({aR:[1.2,.3,.8,0],brow:-.2,smile:.2,browY:.4});
      if(inside(t,93.2,98.7)) set({brow:-.45,smile:-.3});
      if(inside(t,98.75,101)) set({brow:-1,smile:-.9,wide:.6,aR:[1.55,.36,.2,0],lean:.14,talk:say('K')||0});
      if(frozen) set({brow:-.9,smile:-.8,wide:.6,aR:[1.55,.36,.2,0],lean:.14,talk:.4});
      if(inside(t,108.4,123.5)) set({brow:t>114?.7:.1,browY:t>112?.9:.2,smile:-.6,wide:t>117?.3:0,aR:t>114?[.9,.2,1.9,.5]:[.4,.3,.9,0],sweat:t>115?1:0,look:[Math.sin(t*1.6)*.25,0],head:[.02,Math.sin(t*.9)*.08,t>114?.09:0]});
      if(inside(t,124,127.2)) set({brow:.8,browY:.8,smile:-.8,wide:.5,sweat:1});
      if(inside(t,127.2,129.75)) set({brow:-1,smile:-.8,aR:[1.35,.75,.2,0],head:[0,-.3,0]});
      if(inside(t,150.4,153.6)) set({brow:-.2,smile:0});
      if(inside(t,153.6,156.9)) set({brow:.1,browY:.5,smile:1});
      if(inside(t,156.9,160.7)) set({brow:-1,smile:-.9,wide:.35,aR:[.8,.45,1.8,0],head:[.08,0,0]});
      if(inside(t,192.4,195)) set({brow:-.7,smile:-.6,aR:[1.3,.35,.5,0],talk:0});
      pose(caliph,cp,ta,1);
    }

    // ================================================================= the imam (throne hall, shop, prison, court)
    let ip=null,ipos=null,ith=0,ivis=true,isc=1;
    const calm={...down,talk:say('A'),brow:0,browY:.1,smile:.35};
    if(t<19.5||inside(t,45.3,77.45)||inside(t,88.75,129.75)||inside(t,150.45,160.75)||t>=192.45){ // throne hall
      ipos=imamHome;ith=PI/2;ip={...calm,aL:[.42,.04,1.35,.55],aR:[.42,.04,1.35,.55]};
      const set=(o)=>{ip={...ip,...o};};
      if(inside(t,1.4,6.2)) set({head:[-.04,.0,0],look:[0,0],smile:.3});
      if(inside(t,6.35,8.6)) set({aR:[1.15,.3,1.5,0],head:[.05,Math.sin((t-6.35)*7)*.2*span(t,6.4,8),0],smile:.15});
      if(inside(t,13,19.5)) set({head:[lerp(.2,-.03,prog(t,13.6,15.2)),0,0],smile:t>15.6?.9:.25,browY:prog(t,14.4,15.4)*.5});
      if(inside(t,49.6,51)) set({head:[.02,Math.sin((t-49.7)*9)*.17*span(t,49.7,50.7),0],brow:-.2,smile:.1});
      if(inside(t,55.3,61)) set({aR:t>56.6?[1.05,.8,1.75,0]:[.42,.04,1.35,.55],brow:-.35,smile:.15,head:[-.05,0,0]});
      if(inside(t,66.6,73.2)) set({aR:[.85+Math.sin(t*3)*.12,.25,1.35,.2],aL:[.3,.14,.9,0],smile:.6,browY:.4,head:[-.02,t<68?-.35:0,0]});
      if(inside(t,73.2,77.5)) set({smile:.7,head:[0,0,.05]});
      if(inside(t,93.3,98.7)) set({head:[t<95.8?.18:-.02,0,0],aR:t>95.8?[.95,.16,1.9,.5]:[.42,.04,1.35,.55],brow:.25,smile:.3});
      if(inside(t,98.75,108.3)) set({head:[lerp(.24,-.05,prog(t,105.8,107.2)),0,0],smile:t>106.6?.45:.05,brow:0,browY:prog(t,106,107)*.4,eye:t<105.8?.55:1});
      if(inside(t,108.3,124)) set({aR:[.95+Math.sin(t*3.1)*.14,.28,1.45,.2],aL:t>117?[.95+Math.sin(t*2.7+1)*.14,.28,1.45,.2]:[.42,.04,1.35,.55],smile:t>121?.9:.55,browY:.4,head:[-.03,Math.sin(t*1.3)*.06,0]});
      if(inside(t,150.4,160.75)) set({aR:[.8+Math.sin(t*2.6)*.1,.18,1.8,.45],brow:.45,smile:.1,head:[.02,0,0]});
      if(t>=192.45) set({smile:.6,head:[-.03,0,0],browY:.3});
    } else if(inside(t,19.5,45.3)){ // at his shop in Kufa
      ipos=V(-195.3,Y,0);ith=PI/2;
      const work=Math.sin(t*2.6)*.16;
      ip={...calm,lean:.08,aL:[.95+work*.4,.22,.7,0],aR:[.95-work,.22,.7,0],head:[.2,0,0],smile:.65};
      if(inside(t,35,39)) ip={...ip,head:[t>36.3&&t<38.2?-.02:.2,0,0],smile:.85};
      if(inside(t,39.2,45.3)) ip={...ip,head:[.24,0,0],smile:.4};
    } else if(jail.g.visible){
      const sitting={sit:1,aL:[.62,.06,1.15,.45],aR:[.62,.06,1.15,.45],talk:say('A'),smile:.3,brow:0};
      ith=-PI/2;ipos=V(191.2,Y+.1,0);
      if(inside(t,77.45,86.8)) ip={...sitting,head:[t>79.6?-.02:.16,0,0],eye:t<79.4?.2:1,smile:.45};
      else if(inside(t,86.8,88.75)){const up=prog(t,86.8,87.6),go=prog(t,87.7,88.9);ipos=V(lerp(191.2,188.2,go),Y+.1*(1-up),0);ip={...calm,sit:1-up,walk:go>0&&go<1?1:0,phase:go*11};}
      else if(inside(t,129.75,132.6)) ip={...sitting,head:[.05,0,0],smile:.35};
      else if(inside(t,132.6,139.8)){const turn=prog(t,136.4,137.8),sitk=prog(t,138.6,139.7);ipos=V(lerp(192.9,191.2,prog(t,137.8,139.2)),Y+.1*sitk,lerp(-.55,0,prog(t,137.8,139.2)));ith=lerp(PI/2,PI*1.5,turn);ip={...calm,sit:sitk,walk:inside(t,137.8,139)?1:0,phase:t*8,smile:.3,head:[.02,0,0]};}
      else if(inside(t,139.8,150.45)) ip={...sitting,head:[t<141?.16:-.16,0,0],brow:.2};
      else if(inside(t,160.75,163)) ip={...sitting,smile:.6,head:[.02,0,0]};
      else if(inside(t,163,167.7)){const up=prog(t,163.0,164.4);ip={sit:1,aL:[lerp(.62,1.05,up),lerp(.06,.02,up),lerp(1.15,1.2,up),lerp(.45,.3,up)],aR:[lerp(.62,1.05,up),lerp(.06,.02,up),lerp(1.15,1.2,up),lerp(.45,.3,up)],head:[-.24*up,0,0],brow:.85*up,browY:.5*up,smile:lerp(.3,-.35,up),tear:prog(t,164.2,165),look:[0,up*.6]};}
      else ivis=false;
    } else if(inside(t,186,192.45)){ // turns his back on the seat
      const go=prog(t,189.2,192.6);ipos=V(lerp(-44.4,-37.2,go),Y,0);ith=PI/2;
      ip={...calm,walk:go>0&&go<1&&t>189.4?1:0,phase:go*24,head:[0,0,0],smile:.5,aL:[.3,.08,.9,.4],aR:[.3,.08,.9,.4]};
      ivis=t>189.1;
    } else ivis=false;
    show(imam,ivis&&!!ip);
    if(imam.visible){imam.position.copy(ipos);imam.rotation.y=ith;pose(imam,ip,ta,2);}

    // ---------------- Rabi' the doorkeeper
    show(rabi,inHall&&inside(t,0,129.75));
    if(rabi.visible){
      let rp={aL:[.5,.05,1.4,.7],aR:[.5,.05,1.4,.7],smile:.3,talk:say('D'),look:[Math.sin(t*.7)*.3,0]};
      rabi.position.copy(rabiP);rabi.rotation.y=-.35;
      if(t<19){rabi.rotation.y=-.6;if(inside(t,10.4,17))rp={...rp,wide:.8,smile:-.4,brow:.6,browY:.7};}
      if(inside(t,57.7,61.2))rp={...rp,wide:.6,brow:.6};
      if(inside(t,61.2,66.8)){const u=prog(t,61.3,62);rp={aL:[1.35*u,.55,2.0*u,0],aR:[1.35*u,.55,2.0*u,0],wide:1,brow:.8,browY:1,smile:-.6,talk:say('D')||(t<62.6?.75:0),head:[0,t>64.6?.55:0,0],sweat:1};}
      if(inside(t,73.4,77.5))rp={...rp,aR:[1.05,-.05,2.3,.3],smile:.9,eye:.7,browY:.5};
      if(inside(t,98.8,108))rp={...rp,wide:.9,brow:.7,browY:.9,smile:-.5};
      if(inside(t,117,129))rp={...rp,browY:.8,smile:.4,wide:.3};
      pose(rabi,rp,ta,3);
    }
    // ---------------- guards in the hall
    guards.forEach((g,i)=>{show(g,inHall&&(t<186||t>192));if(!g.visible)return;
      pose(g,{aR:[.55,.2,1.0,0],smile:.15,wide:frozen||inside(t,10.4,13)?.7:0,brow:0},frozen?100.85+i*.01:t,i);});

    // ---------------- guard at the cell door
    show(escort,jail.g.visible&&inside(t,86.4,88.75));
    jail.door.rotation.y=-1.75*prog(t,86.0,86.9)*(1-prog(t,89,89.1));
    if(escort.visible){escort.position.set(186.6,Y,1.5);escort.rotation.y=2.4;pose(escort,{aR:[1.2,.5,.3,0],aL:[.5,.2,1.0,0],brow:-.3},t,7);}

    // ================================================================= Kufa: customers and the eager man
    const shopping=kf_.g.visible&&inside(t,19.5,46);
    folk.forEach((f,i)=>{f.visible=shopping;if(!shopping)return;
      const spot=[[-191.9,2.9,-2.2],[-186,-4.2,.9],[-182,3.6,-2.6]][i];f.position.set(spot[0],Y,spot[1]);f.rotation.y=spot[2];
      if(i){const off=Math.sin(t*.35+i)*2;f.position.x+=off;f.rotation.y=Math.cos(t*.35+i)>0?PI/2:-PI/2;pose(f,{walk:1,phase:off*4},t,i+5);}
      else pose(f,{aL:[.7+Math.sin(t*2.4)*.2,.2,.9,0],aR:[.3,.2,.5,0],talk:Math.max(0,Math.sin(t*7))*.25,smile:.7,head:[.08,0,0]},t,8);});
    greedy.visible=kf_.g.visible&&inside(t,38.7,43.9);
    if(greedy.visible){const go=prog(t,38.8,40.6);greedy.position.set(-190.0,Y,lerp(7.6,1.25,go));greedy.rotation.y=go<1?PI:PI*.62;
      pose(greedy,go<1?{walk:1,phase:t*14,lean:.22,aL:[1.3,.3,.6,0],aR:[1.3,.3,.6,0],wide:.8,smile:1,browY:.8}:{aL:[2.2,.5,.6,0],aR:[2.2,.5,.6,0],wide:.9,smile:1,browY:1,talk:Math.max(0,Math.sin(t*9))*.4,head:[-.25,0,0]},t,9);}
    // power, wealth, palace
    const when=[41.42,42.15,42.85];
    icons.forEach((o,i)=>{const on=when[i];o.visible=t>on&&t<44.4;if(!o.visible)return;const u=clamp((t-on)/.35);const pop=u+Math.sin(u*PI)*.35;
      const spin=t>43.3?(t-43.3):0;o.position.set(-192.8,Y+3.15+Math.sin(t*3+i)*.07+(i===1?.25:0)+spin*spin*2.2,(i-1)*1.05);
      o.scale.setScalar(pop*(1-prog(t,43.9,44.4)));o.rotation.y=(t-on)*1.6+spin*7+PI/2;});

    // ================================================================= the book, the summons
    book.visible=inside(t,18.8,22.6);
    if(book.visible){const open=prog(t,19.4,20.2);book.children.slice(0,2).forEach((h,i)=>{const s=i?1:-1;h.rotation.z=s*lerp(1.45,.13,open);});leaf.visible=t>20.2;leaf.rotation.z=PI*prog(t,20.4,21.6);book.position.y=Y+25+Math.sin(t*2)*.12;}
    summons.visible=inside(t,31.6,35.2);trail.visible=summons.visible;
    if(summons.visible){const pos=rollAt(t);summons.position.copy(pos);summons.rotation.set(Math.sin(t*5)*.25,PI/2,t*3);
      trail.userData.set(i=>{const back=R[i]*.55;if(t-back<32)return null;const w=rollAt(t-back);return [w.x+(R[i+1]-.5)*.9*back*2,w.y+(R[i+2]-.5)*.9*back*2,w.z+(R[i+3]-.5)*.9*back*2];});}

    // ================================================================= the post on offer
    const offer1=inside(t,1.0,10.3),offer2=inside(t,89.6,98.9);
    post.visible=offer1||offer2;postGlow.visible=post.visible;
    if(post.visible){
      const k=offer1?prog(t,2.0,4.6)*(1-prog(t,6.6,7.6)):prog(t,89.8,91.6)*(1-prog(t,95.8,97.6));
      post.position.set(lerp(7.4,4.9,k),Y+lerp(2.25,1.85,k)+Math.sin(t*2.2)*.04,lerp(-1.0,.55,k));post.rotation.y=-.5+Math.sin(t*.8)*.2;
      const s=offer1?prog(t,1.0,1.5):prog(t,89.6,90.1);post.scale.setScalar(s*1.1);postGlow.position.copy(post.position).add(V(.2,.1,0));postGlow.scale.setScalar(1.7*s);postGlow.material.opacity=.55;
    }
    // ---------------- the oath that can be broken
    oath.visible=inside(t,74.6,77.45);
    if(oath.visible){const u=prog(t,74.6,75.0),br=prog(t,75.5,76.0);oath.position.set(7.35,Y+1.72,.5);oath.rotation.y=-PI/2;oath.scale.setScalar(u*.62);
      halves.forEach((h,i)=>{const s=i?1:-1;h.position.set(s*br*.22,-br*br*.3,0);h.rotation.z=-s*br*.45;});}
    bags.forEach((b,i)=>{b.visible=inside(t,73.8,77.45);if(b.visible){const u=clamp((t-73.9-i*.18)/.35);b.position.set(8.2+i*.12,Y+.66+(1-u*u)*2.5,[1.35,2.0,-1.45][i]);b.scale.setScalar(u>0?.85:0);}});
    coins.visible=inside(t,74,77.45);
    if(coins.visible) coins.userData.set(i=>{const born=74+R[i]*1.6;if(t<born)return null;const f=clamp((t-born)/.5);return [[7.9+(R[i+40]-.5)*1.1,lerp(Y+3.6,Y+.7+R[i+80]*.12,f*f),(i%2?1.6:-1.5)+(R[i+120]-.5)*.9],[(1-f)*8,R[i]*6,0],1];});

    // ---------------- checkmate
    const fall=prog(t,124.55,125.25);const kg=hall.king;
    kg.rotation.z=inside(t,124.5,186)?-1.5*fall*(1-prog(t,127,129)*0):0;kg.position.y=.026+Math.sin(fall*PI)*.02+(fall>=1?.02:0);
    if(inside(t,120,124.45)) kg.position.y=.026+Math.abs(Math.sin((t-120)*9))*.004;

    // ================================================================= years earlier: the governor
    const past=inside(t,167.7,173.85);
    show(governor,past);young.visible=past;govGuards.forEach(g=>g.visible=past);
    if(past){
      young.position.set(-189.2,Y,0);young.rotation.y=PI/2;
      pose(young,{...down,aL:[.42,.04,1.35,.55],aR:[.42,.04,1.35,.55],head:[t<170.6?0:.04,t>171.2&&t<172.6?Math.sin((t-171.2)*7)*.17:0,0],smile:.2,brow:t>172.8?.3:-.05},t,2);
      governor.position.set(-185.4,Y,0);governor.rotation.y=-PI/2;
      const angry=prog(t,171.8,172.3);
      pose(governor,{aR:[lerp(1.2,1.5,angry),.32,lerp(.8,.2,angry),0],aL:[.2,.3,.6,0],brow:lerp(-.2,-1,angry),smile:lerp(.5,-.9,angry),talk:angry*Math.max(0,Math.sin(t*11))*.5,lean:angry*.1},t,12);
      govGuards.forEach((g,i)=>{const s=i?1:-1,go=prog(t,172.4,174.2);g.position.set(lerp(-184,-188.1,go),Y,s*lerp(3.4,1.35,go));g.rotation.y=go>0&&go<1?-PI/2-s*.3:-PI/2;pose(g,go>0&&go<1?{walk:1,phase:go*16,brow:-.5}:{aR:[.3,.2,.6,0],brow:-.4},t,i+13);});
      post.visible=true;postGlow.visible=true;post.scale.setScalar(.95);post.position.set(-186.5,Y+1.75,.45);post.rotation.y=-.5;postGlow.position.copy(post.position);postGlow.scale.setScalar(1.2);
    }
    // the whip lies in the corner only for that one beat
    jail.whip.visible=inside(t,173.85,177.55);

    // ================================================================= his mother
    mother.visible=home.g.visible;
    if(mother.visible){mother.position.set(-192.6,Y+.12,45);mother.rotation.y=1.25;
      const wipe=span(t,182.6,184.8,.6);
      pose(mother,{sit:1,aL:[.62,.06,1.2,.5],aR:[lerp(.62,1.15,wipe),lerp(.06,.04,wipe),lerp(1.2,2.25,wipe),lerp(.5,.35,wipe)],head:[.2-prog(t,180,182)*.26+prog(t,184.6,186)*.2,.05,.04],brow:1,browY:.35,smile:-.85,tear:prog(t,178.6,179.6),eye:.85,look:[-.1,.2]},t,15);
      home.flame.scale.set(1+Math.sin(t*17)*.12,2+Math.sin(t*13)*.25,1+Math.sin(t*19)*.12);}

    // ================================================================= today: everyone wants the seat
    const tugging=inside(t,186,192.45);
    tug.forEach(c=>c.visible=tugging);
    court.chair.visible=true;court.chair.position.set(-5.5,.4,0);court.chair.rotation.set(0,0,0);
    if(tugging){
      const jerk=Math.sin(t*7.5);court.chair.position.set(-5.5+jerk*.1,.55+Math.abs(jerk)*.06,Math.sin(t*5.3)*.12);court.chair.rotation.x=jerk*.13;
      tug.forEach((c,i)=>{const s=i<2?-1:1,front=i%2;const x=-45.5+(front?.95:-.55),z=s*(1.55+(front?.05:-.1));
        c.position.set(x+jerk*.08*s,Y+(front?.02:.4),z+Math.sin(t*7.5+i)*.12);c.rotation.y=s<0?(front?-.35:.35):(front?PI+.35:PI-.35);
        pose(c,{aL:[1.45,.02,.3+Math.sin(t*7.5+i)*.25,0],aR:[1.45,.02,.3+Math.sin(t*7.5+i)*.25,0],lean:-.22+Math.sin(t*7.5+i*2)*.08,brow:-.8,smile:-.6,wide:.3,talk:Math.max(0,Math.sin(t*9+i*2))*.6,sweat:i%2},t,i+20);});
    }
    court.scale.userData.tilt(Math.sin(t*1.1)*.09+(tugging?Math.sin(t*7.5)*.1:0));

    // ================================================================= the scales in the cell
    const mz=prog(t,164.4,165.8);mizan.visible=jail.g.visible&&inside(t,164.4,167.7);mizGlow.visible=mizan.visible;
    if(mizan.visible){mizan.scale.setScalar(.95*mz);mizan.userData.tilt(Math.sin((t-164.4)*1.7)*.16*(1-prog(t,166,167.7)*.6));mizGlow.scale.setScalar(5*mz);mizGlow.material.opacity=.4*mz;}

    // ================================================================= dust, motes, lights
    sparks.visible=inside(t,124.55,126)||inside(t,10.4,11.6)||inside(t,98.9,100.2)||inside(t,195.4,198.8);
    if(sparks.visible){
      if(t>195) sparks.userData.set(i=>[1.5+Math.cos(R[i]*6.28+t*.6)*(.5+R[i+5]*.9),Y+.3+((R[i+9]+t*.22)%1)*3.6,Math.sin(R[i]*6.28+t*.6)*(.5+R[i+5]*.9)]);
      else if(t>124) sparks.userData.set(i=>{if(i>60)return null;const a=t-124.55,an=R[i]*6.28,v=.2+R[i+1]*.7;return [6.9+Math.cos(an)*v*a,Y+.92+R[i+2]*1.2*a-a*a*.7,-2.7+Math.sin(an)*v*a];});
      else sparks.visible=false;
    }
    motes.visible=hall.g.visible&&cam.y<Y+9;
    if(motes.visible) motes.userData.set(i=>[-11+R[i]*21+Math.sin(ta*.6+i)*.3,Y+.4+((R[i+420]+ta*.035)%1)*5.5,(R[i+840]-.5)*9]);
    petals.visible=inside(t,194,DUR)||inside(t,166,167.7);
    if(petals.visible){if(t<170) petals.userData.set(i=>[190.5+R[i]*3,Y+.3+((R[i+100]+t*.12)%1)*5,(R[i+200]-.5)*3]);
      else petals.userData.set(i=>[cam.x+4+R[i]*30,cam.y-14+((R[i+100]+t*.03)%1)*18,(R[i+200]-.5)*30]);}
    warm.intensity=0;key.intensity=0;
    if(jail.g.visible){warm.position.set(188.6,Y+3.5,-2.6);warm.intensity=9*(1+Math.sin(t*11)*.06+Math.sin(t*23)*.04);if(inside(t,174.3,176.6)){const k=((t-174.3)*3.2)%1;warm.intensity*=.35+.65*clamp(k*3);}
      key.position.set(188.6,Y+3,1.6);key.intensity=5;key.color.set('#ffe0bc');}
    else if(home.g.visible){warm.position.set(-192,Y+1.3,46.2);warm.intensity=7*(1+Math.sin(t*13)*.07);key.position.set(-189,Y+3,47);key.intensity=2;key.color.set('#c8d4ff');}
    else if(hall.g.visible&&cam.y<Y+10){warm.position.set(8,Y+4.5,0);warm.intensity=5;
      key.color.set(inside(t,98.8,101)||inside(t,157.3,160.75)?'#ff6a4a':'#ffe8c8');key.position.set(clamp(cam.x,-8,8),Y+3.6,cam.z*.6);key.intensity=inside(t,98.8,101)||inside(t,157.3,160.75)?6:2.4;}

    // ---------------- lens
    const dist=cam.distanceTo(focus);
    const soft=1-prog(cam.y,Y+5,Y+12);
    return {focus:Math.min(dist,60),aperture:lerp(1.2,dist<6?6.5:4,soft),exposure:jail.g.visible?1.12:1.02};
  }};
}

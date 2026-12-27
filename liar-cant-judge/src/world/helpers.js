import * as THREE from 'three';
import {G,M,group,mat} from './util';
export const Y=.65;
// a pointed arch built from alternating stones, in the plane facing +x
export function arch(bk,a,b,x,y,z,half,rise,th=.28,depth=.5,n=15){
  for(const s of [-1,1]) for(let i=0;i<n/2;i++){const u=(i+.5)/(n/2);const ang=u*Math.PI/2;
    const cz=s*half*Math.cos(ang),cy=rise*Math.sin(ang);const tz=-s*half*Math.sin(ang),ty=rise*Math.cos(ang);const rot=Math.atan2(ty,tz);
    bk.add(G.box(depth,th,(Math.hypot(half,rise)*1.2)/(n/2)*1.12),i%2?a:b,[x,y+cy,z+cz],[-rot,0,0]);}
}
export function column(bk,stone,gold,x,z,h){
  bk.add(G.box(.5,.16,.5),stone,[x,.08,z]).add(G.cyl(.2,.22,.14,16),stone,[x,.23,z]).add(G.cyl(.135,.165,h-.7,18),stone,[x,.3+(h-.7)/2,z]);
  for(const yy of [.34,h-.44]) bk.add(G.tor(.16,.035,8,24),gold,[x,yy,z],[Math.PI/2,0,0]);
  bk.add(G.lathe([[.001,0],[.15,0],[.18,.1],[.27,.24],[.001,.24]],20),stone,[x,h-.4,z]).add(G.box(.56,.16,.56),stone,[x,h-.08,z]);
}
export function pot(bk,m,x,y,z,s=1){bk.add(G.lathe([[.001,0],[.2,.01],[.34,.2],[.36,.34],[.24,.52],[.16,.6],[.2,.68],[.17,.7]],20),m,[x,y,z],[0,0,0],[s,s,s]).add(G.tor(.34*s,.022*s,8,24),mat('#e8d2a0'),[x,y+.3*s,z],[Math.PI/2,0,0]);}
export function lantern(parent,x,y,z,len=.5){
  const g=group(parent,[x,y,z]),brass=mat('#b8862c',{metalness:.7,roughness:.35});
  for(let i=0;i<Math.ceil(len/.06);i++) M(G.tor(.022,.006,6,12),brass,g,[0,.3+i*.05,0],[0,i%2?Math.PI/2:0,0],[1,1.3,1],false);
  M(G.cone(.18,.16,8),brass,g,[0,.22,0]);M(G.cyl(.13,.09,.28,8),mat('#ffd98a',{emissive:'#ffb23c',emissiveIntensity:2.2,transparent:true,opacity:.95}),g,[0,0,0],[0,0,0],[1,1,1],false);
  for(let i=0;i<8;i++){const a=i*.785;M(G.cyl(.008,.008,.3,5),brass,g,[Math.cos(a)*.118,0,Math.sin(a)*.118],[Math.sin(a)*.14,0,-Math.cos(a)*.14]);}
  M(G.cyl(.1,.05,.07,8),brass,g,[0,-.17,0]);M(G.sph(.03,8,6),brass,g,[0,-.23,0]);return g;
}

import * as THREE from 'three';
import {G,group,kf,rnd,reseed,U as Shared} from './util';
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}`;
export function makeEnv(scene){
  reseed(11);
  const U={t:{value:0},top:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunCol:{value:new THREE.Color()},sunDir:{value:new THREE.Vector3(0,1,0)},deep:{value:new THREE.Color()},night:{value:0},fogD:{value:.006},storm:{value:0}};
  const sky=new THREE.Mesh(G.sph(420,32,20),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,
    vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 top,hor,sunCol,sunDir;uniform float night,t;varying vec3 d;${NOISE}
    void main(){vec3 n=normalize(d);float h=max(n.y,0.);vec3 c=mix(hor,top,pow(h,.5));
    float s=max(dot(n,sunDir),0.);
    if(night>.01&&n.y>0.02){vec3 q=floor(n*230.);float r=fract(sin(dot(q,vec3(12.9898,78.233,45.164)))*43758.5453);c+=vec3(step(.9972,r))*night*(.7+.6*sin(t*3.+r*90.))*1.4;
      float mw=exp(-pow(dot(n,normalize(vec3(.3,.5,.8)))*4.,2.));c+=vec3(.16,.19,.34)*mw*night*fbm(n.xz*9.+n.y*5.);}
    c+=sunCol*(pow(s,1400.)*4.+pow(s,60.)*.34+pow(s,5.)*.14);
    c=mix(c,vec3(1.6,1.7,2.0),smoothstep(.99925,.99955,s)*night*(.75+.25*vn(n.xy*160.)));
    vec2 p=n.xz/(n.y+.16)*1.25+vec2(t*.006,t*.002);float k=fbm(p*1.3+fbm(p*.7)*1.4);float cov=smoothstep(.5,.82,k)*smoothstep(.0,.13,n.y)*(1.-night*.75);
    float lit=fbm(p*1.3+fbm(p*.7)*1.4+sunDir.xz*.09);vec3 cloud=mix(mix(hor,vec3(1.),.55)*.86,mix(vec3(1.),sunCol,.45)*1.12,clamp((k-lit)*4.5+.55,0.,1.));
    cloud+=sunCol*pow(s,8.)*.5;c=mix(c,cloud,cov*.93);
    c=mix(c,hor,exp(-h*18.)*.75);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`}));
  sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(360,360,240,240).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,
    vertexShader:`uniform float t,storm;varying vec3 wp;varying float wh;
    float W(vec2 p){float k=1.+storm*1.6;return (.1*sin(p.x*.55+t*1.5)+.07*sin(p.y*.8+t*1.9+p.x*.2)+.045*sin((p.x+p.y)*1.4-t*2.3))*k+storm*.16*sin(p.x*.23-t*1.3+p.y*.17);}
    void main(){vec4 w=modelMatrix*vec4(position,1.);float land=0.;wh=W(w.xz)*(1.-land*.7);w.y+=wh;wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform float t,night,fogD,storm;uniform vec3 top,hor,sunCol,sunDir,deep;varying vec3 wp;varying float wh;${NOISE}
    float H(vec2 p){return fbm(p*.9+vec2(t*.32,t*.21))*.55+fbm(p*2.6-vec2(t*.5,-t*.37))*.22+vn(p*7.+t*1.1)*.035;}
    void main(){vec2 p=wp.xz;float dist=length(cameraPosition-wp);float fl=1./(1.+dist*.03);
    float e=.08,h0=H(p);float dx=(H(p+vec2(e,0.))-h0)/e,dz=(H(p+vec2(0.,e))-h0)/e;
    dx+=.06*cos(p.x*.55+t*1.5)+.07*cos((p.x+p.y)*1.4-t*2.3);dz+=.056*cos(p.y*.8+t*1.9+p.x*.2)+.07*cos((p.x+p.y)*1.4-t*2.3);
    float k=(.55+storm*.35)*fl+.08;vec3 n=normalize(vec3(-dx*k,1.,-dz*k));vec3 v=normalize(cameraPosition-wp);
    float f=.03+.97*pow(1.-max(dot(n,v),0.),4.);vec3 r=reflect(-v,n);r.y=abs(r.y);
    vec3 sk=mix(hor,top,pow(r.y,.5));vec3 body=deep*(1.+wh*2.4)+vec3(0.,.09,.085)*max(dot(n,v),0.)*(1.-night*.85);
    vec3 c=mix(body,sk,clamp(f,0.,1.));
    float s=max(dot(r,sunDir),0.);c+=sunCol*(pow(s,420.)*5.+pow(s,60.)*.45);
    float spark=step(.985,vn(p*14.+t*2.))*pow(s,14.);c+=sunCol*spark*3.*fl;
    float shore=abs(p.x);
    float crest=smoothstep(.13,.26,wh)*smoothstep(.45,.75,fbm(p*3.+t*.4))*(.35+storm);c=mix(c,vec3(.9,.94,.95)*(1.-night*.6),clamp(crest,0.,.7));
    if(shore>1.e5){float q=(shore-52.)/8.;vec3 shallow=vec3(.12,.66,.62)*(1.-night*.8)+sunCol*.05;c=mix(c,shallow,clamp(q*q*.75,0.,.75));
      float wob=fbm(p*.8+vec2(0.,t*.3));float a=sin(q*13.-t*2.+wob*5.);float foam=smoothstep(.72,1.,a)*smoothstep(.35,1.,q)*smoothstep(.3,.7,fbm(p*4.-t*.5));
      foam+=smoothstep(.93,1.04,q+wob*.08-.02);c=mix(c,vec3(.97,.97,.93)*(1.-night*.68),clamp(foam,0.,.92));}
    float fg=1.-exp(-pow(dist*fogD,2.));c=mix(c,hor,fg);
    if(!gl_FrontFacing){c=mix(vec3(.02,.16,.22),vec3(.25,.6,.65),pow(max(-v.y,0.),2.))+sunCol*.15*pow(abs(sin(p.x*2.+t*2.)*sin(p.y*2.3+t*1.7)),6.);}
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`}));
  sea.frustumCulled=false;scene.add(sea);
  const hemi=new THREE.HemisphereLight(0xffffff,0x886644,1);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xffffff,2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:90});sun.shadow.bias=-.0004;sun.shadow.normalBias=.028;sun.shadow.radius=9;
  scene.add(sun,sun.target);
  const fill=new THREE.DirectionalLight(0xffffff,.6);scene.add(fill,fill.target);
  scene.fog=new THREE.FogExp2(0xffffff,.006);
  const C=(h)=>{const c=new THREE.Color(h);return [c.r,c.g,c.b];};
  // name: [top, horizon, sun light, elevation, azimuth, sunI, hemiSky, hemiGround, hemiI, deep water, night, fog]
  const P={
    morning:['#4f9be0','#e3eee6','#fff0cc',.62,.6,2.7,'#dcecff','#c29a6e',1.55,'#0d6a80',0,.0062],
    bright:['#3d8cdc','#e8f1ee','#fff4d8',.85,.9,2.9,'#e2efff','#c8a478',1.6,'#0f7488',0,.0055],
    gold:['#6e96d0','#ffe0b0','#ffd48a',.34,.2,3.0,'#fff0d0','#b48458',1.45,'#1a5c74',0,.0065],
    holy:['#6a8ed6','#ffeac0','#ffdc92',.26,3.14,2.8,'#fff4da','#bc9268',1.6,'#1f6686',0,.006],
    sunset:['#5a5a9a','#ffb478','#ffbe80',.14,3.14,2.7,'#cfc6ee','#96705c',1.45,'#283a60',.02,.0062],
    dusk:['#232c68','#d07c8c','#ff9a70',.05,3.14,1.4,'#a4a4e0','#5c4650',1.4,'#182452',.5,.007],
    night:['#0a1438','#2d4884','#bcd2ff',.17,-2.72,1.6,'#94aaf0','#463e62',1.6,'#0a1a46',1,.007],
    dawn:['#6678c4','#ffc8a8','#ffc088',.16,0,2.5,'#e8d0e8','#94705c',1.45,'#2a507c',.05,.0062],
  };
  return {U,sky,sea,sun,hemi,
    setMood(K,t,focus,cam){
      const keys=K.map(([tm,n])=>{const p=P[n];return [tm,[...C(p[0]),...C(p[1]),...C(p[2]),p[3],p[4],p[5],...C(p[6]),...C(p[7]),p[8],...C(p[9]),p[10],p[11]]];});
      const v=kf(t,keys);const col=(i,c)=>c.setRGB(v[i],v[i+1],v[i+2]);
      col(0,U.top.value);col(3,U.hor.value);col(6,sun.color);U.sunCol.value.copy(sun.color);
      const el=v[9],az=v[10];U.sunDir.value.set(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el)).normalize();
      sun.intensity=v[11]*.84;col(12,hemi.color);col(15,hemi.groundColor);hemi.intensity=v[18]*1.18;col(19,U.deep.value);U.night.value=v[22];U.fogD.value=v[23];
      scene.fog.density=v[23];scene.fog.color.copy(U.hor.value);
      const L=U.sunDir.value.clone();L.y=Math.max(L.y,.5);L.normalize();
      sun.position.copy(focus).addScaledVector(L,36);sun.target.position.copy(focus);
      fill.color.copy(U.hor.value).lerp(new THREE.Color(1,1,1),.4);fill.intensity=.75;fill.position.copy(cam).add(new THREE.Vector3(0,3,0));fill.target.position.copy(focus);
      Shared.rim.value.copy(sun.color).lerp(U.top.value,v[22]*.6);Shared.rimK.value=.34+v[22]*.25;
      sky.position.copy(cam);U.t.value=t;sea.position.set(Math.round(cam.x/1.5)*1.5,0,Math.round(cam.z/1.5)*1.5);
    }};
}

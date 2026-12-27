import * as THREE from 'three';
const VS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const quadGeo=new THREE.PlaneGeometry(2,2);
export function makePost(r,W,H){
  const rt=(w,h,opts={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false,...opts});
  const depthTexture=new THREE.DepthTexture(W,H);depthTexture.type=THREE.UnsignedIntType;
  const sceneRT=rt(W,H,{depthBuffer:true,depthTexture,samples:4});
  const accum=rt(W,H),comp=rt(W,H);
  const mips=[2,4,8,16].map(d=>rt(Math.max(1,W/d|0),Math.max(1,H/d|0)));
  const ups=[2,4,8].map(d=>rt(Math.max(1,W/d|0),Math.max(1,H/d|0)));
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),scene=new THREE.Scene(),quad=new THREE.Mesh(quadGeo);quad.frustumCulled=false;scene.add(quad);
  const SM=(frag,uniforms,extra={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:frag,uniforms,depthTest:false,depthWrite:false,...extra});
  const pass=(m,target)=>{quad.material=m;r.setRenderTarget(target);r.render(scene,cam);};
  // add each motion-blur moment into one buffer; alpha carries linear depth
  const acc=SM(`uniform sampler2D c,d;uniform float w,n,f;varying vec2 vUv;void main(){float z=texture2D(d,vUv).x;float L=(n*f)/(f-z*(f-n));
    gl_FragColor=vec4(texture2D(c,vUv).rgb*w,min(L,600.)*w);}`,{c:{value:sceneRT.texture},d:{value:depthTexture},w:{value:1},n:{value:.1},f:{value:1000}},
    {blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,transparent:true});
  // ambient occlusion + depth of field
  const dof=SM(`uniform sampler2D c;uniform vec2 px;uniform float focus,aperture,maxR,ao;varying vec2 vUv;
    float coc(float d){float k=(d-focus)/max(d,.1);return clamp(abs(k)*aperture-.6,0.,maxR);}
    float occ(vec2 uv,float d){float rad=clamp(90./d,3.,26.);float s=0.;for(int i=0;i<8;i++){float a=float(i)*.3927+fract(sin(dot(uv,vec2(12.9,78.2)))*437.5)*.39;float q=rad*(.35+.65*fract(float(i)*.618));vec2 o=vec2(cos(a),sin(a))*q*px;
      float d1=texture2D(c,uv+o).a,d2=texture2D(c,uv-o).a;float h=d-(d1+d2)*.5;s+=smoothstep(.004*d,.03*d,h)*(1.-smoothstep(.5,1.4,max(abs(d-d1),abs(d-d2))));}return s/8.;}
    void main(){vec4 m=texture2D(c,vUv);float d=m.a;float R=coc(d);vec3 sum=m.rgb;float tot=1.;
      for(int i=1;i<48;i++){float a=float(i)*2.39996;float q=sqrt(float(i)/47.)*maxR;vec2 uv=vUv+vec2(cos(a),sin(a))*q*px;vec4 s=texture2D(c,uv);
        float sr=coc(s.a);if(s.a>d)sr=min(sr,R);float w=smoothstep(q-1.,q+1.,sr);sum+=s.rgb*w;tot+=w;}
      vec3 col=sum/tot;float o=d<80.?occ(vUv,d)*ao*(1.-clamp(R/5.,0.,1.)):0.;col*=mix(vec3(1.),vec3(.45,.30,.26),clamp(o,0.,1.));gl_FragColor=vec4(col,d);}`,
    {c:{value:accum.texture},px:{value:new THREE.Vector2(1/W,1/H)},focus:{value:5},aperture:{value:10},maxR:{value:9*W/720},ao:{value:.75}});
  const down=SM(`uniform sampler2D c;uniform vec2 px;uniform float th;varying vec2 vUv;void main(){vec3 s=texture2D(c,vUv).rgb*.25;
    s+=.1875*(texture2D(c,vUv+px*vec2(1,1)).rgb+texture2D(c,vUv+px*vec2(-1,1)).rgb+texture2D(c,vUv+px*vec2(1,-1)).rgb+texture2D(c,vUv+px*vec2(-1,-1)).rgb);
    if(th>0.){float l=max(max(s.r,s.g),s.b);s*=max(l-th,0.)/max(l,.001);s=min(s,vec3(6.));}gl_FragColor=vec4(s,1.);}`,{c:{value:null},px:{value:new THREE.Vector2()},th:{value:0}});
  const up=SM(`uniform sampler2D a,b;uniform vec2 px;varying vec2 vUv;void main(){vec3 s=texture2D(a,vUv).rgb*.25;
    s+=.125*(texture2D(a,vUv+px*vec2(1,0)).rgb+texture2D(a,vUv-px*vec2(1,0)).rgb+texture2D(a,vUv+px*vec2(0,1)).rgb+texture2D(a,vUv-px*vec2(0,1)).rgb);
    s+=.0625*(texture2D(a,vUv+px).rgb+texture2D(a,vUv-px).rgb+texture2D(a,vUv+px*vec2(1,-1)).rgb+texture2D(a,vUv+px*vec2(-1,1)).rgb);gl_FragColor=vec4(s+texture2D(b,vUv).rgb,1.);}`,
    {a:{value:null},b:{value:null},px:{value:new THREE.Vector2()}});
  const fin=SM(`uniform sampler2D c,bl;uniform float exposure,sat,time,bloom;uniform vec3 tint;varying vec2 vUv;
    vec3 neutral(vec3 color){const float start=.8-.04,desat=.15;float x=min(color.r,min(color.g,color.b));float off=x<.08?x-6.25*x*x:.04;color-=off;
      float peak=max(color.r,max(color.g,color.b));if(peak<start)return color;const float d=1.-start;float np=1.-d*d/(peak+d-start);color*=np/peak;float g=1.-1./(desat*(peak-np)+1.);return mix(color,vec3(np),g);}
    void main(){vec3 col=texture2D(c,vUv).rgb+texture2D(bl,vUv).rgb*bloom;col*=exposure*tint;col=neutral(col);
      float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,sat);
      col+=vec3(.018,.008,.022)*(1.-smoothstep(0.,.35,l));col*=mix(vec3(1.),vec3(1.03,1.0,.95),smoothstep(.4,1.,l));
      vec3 s=mix(col*12.92,1.055*pow(max(col,0.),vec3(1./2.4))-.055,step(.0031308,col));
      s=mix(s,s*s*(3.-2.*s),.03);vec2 q=vUv-.5;s*=1.-dot(q,q)*.34;s+=(fract(sin(dot(vUv*1000.+time,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;gl_FragColor=vec4(s,1.);}`,
    {c:{value:comp.texture},bl:{value:null},exposure:{value:1.08},sat:{value:1.0},time:{value:0},bloom:{value:.42},tint:{value:new THREE.Color(1,1,1)}});
  return {
    render(film,times){
      r.setRenderTarget(accum);r.setClearColor(0x000000,0);r.clear();
      let info;
      times.forEach((t,i)=>{const nfo=film.update(t);if(i===(times.length>>1))info=nfo;
        r.setRenderTarget(sceneRT);r.setClearColor(0x000000,1);r.clear();r.render(film.scene,film.camera);
        acc.uniforms.w.value=1/times.length;r.autoClear=false;pass(acc,accum);r.autoClear=true;});
      dof.uniforms.focus.value=info.focus;dof.uniforms.aperture.value=info.aperture*W/720;pass(dof,comp);
      let src=comp;mips.forEach((m,i)=>{down.uniforms.c.value=src.texture;down.uniforms.px.value.set(1/src.width,1/src.height);down.uniforms.th.value=i?0:.92;pass(down,m);src=m;});
      let a=mips[3];for(let i=2;i>=0;i--){up.uniforms.a.value=a.texture;up.uniforms.b.value=mips[i].texture;up.uniforms.px.value.set(1/a.width,1/a.height);pass(up,ups[i]);a=ups[i];}
      fin.uniforms.bl.value=a.texture;fin.uniforms.time.value=times[0]%10;fin.uniforms.exposure.value=info.exposure;pass(fin,null);
    }
  };
}

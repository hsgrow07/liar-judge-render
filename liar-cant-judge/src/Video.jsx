import React,{useLayoutEffect,useRef,useState,useEffect} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,delayRender,continueRender,Audio,staticFile} from 'remotion';
import * as THREE from 'three';
import '@fontsource/noto-nastaliq-urdu/700.css';
import '@fontsource/amiri/700.css';
import {buildFilm,CUTS,shotIndex,DUR} from './world/film';
import {makePost} from './world/post';
import words from './words.json';
import B from './beats.json';

const URDU="'Noto Nastaliq Urdu', serif";
const S=(id)=>B[id][0];
const useT=()=>{const f=useCurrentFrame();const {fps}=useVideoConfig();return f/fps;};
const clamp=(x)=>Math.max(0,Math.min(1,x));
const span=(t,a,b,r=.25)=>clamp((t-a)/r)*clamp((b-t)/r);

function Stage({samples,shutter}){
  const ref=useRef(null),api=useRef(null);const frame=useCurrentFrame();const {fps,width,height}=useVideoConfig();
  const [ready,setReady]=useState(false);const [h]=useState(()=>delayRender('fonts and scene',{timeoutInMilliseconds:300000}));
  const dpr=typeof window!=='undefined'?window.devicePixelRatio||1:1;const W=Math.round(width*dpr),H=Math.round(height*dpr);
  useEffect(()=>{Promise.all([document.fonts.load("700 40px 'Noto Nastaliq Urdu'",'امام ابو حنیفہؒ'),document.fonts.load('700 40px Amiri','مَنْ جُعِلَ ﷺ')]).then(()=>setReady(true));},[]);
  useLayoutEffect(()=>{
    if(!ready)return;
    if(!api.current){
      const r=new THREE.WebGLRenderer({canvas:ref.current,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
      r.setPixelRatio(1);r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.NoToneMapping;
      api.current={r,film:buildFilm(),post:makePost(r,W,H)};}
    const {r,film,post}=api.current;
    // motion blur: blend several moments inside the shutter window (0.5 = a 180 degree shutter),
    // never mixing two places across a transition
    const n=Math.max(1,Math.round(samples)),t0=frame/fps,shot=shotIndex(t0);
    const lo=shot?CUTS[shot-1][0]:0,hi=shot<CUTS.length?CUTS[shot][0]-1e-3:DUR;
    const times=Array.from({length:n},(_,i)=>Math.min(hi,Math.max(lo,(frame+(n>1?((i+.5)/n-.5)*shutter:0))/fps)));
    post.render({scene:film.scene,camera:film.camera,update:(t)=>film.update(t,shot)},times);
    r.getContext().finish();continueRender(h);
  },[frame,ready,samples,shutter]);
  return <canvas ref={ref} width={W} height={H} style={{width:'100%',height:'100%'}}/>;
}

// ---------------------------------------------------------------- captions: one Urdu word at a time
const bare=(w)=>w.replace(/["“”،,:۔]/g,'').replace(/\.+/g,'').trim();
const RED='#ff5a4a',GOLD='#ffd21f',CYAN='#45e3ff',GREEN='#6dff9a',ORANGE='#ffac40',PINK='#ff9ec4';
const KEY={'جھوٹ':RED,'جھوٹا':RED,'انکار':RED,'نہیں':RED,'ہار':RED,'جیل':RED,'کوڑے':RED,'ذبح':RED,'غصے':RED,
  'طاقتور':GOLD,'عہدہ':GOLD,'طاقت':GOLD,'دولت':GOLD,'محل':GOLD,'قاضی':GOLD,'القضاۃ':GOLD,'امام':GOLD,'لفظ':GOLD,'دس':GOLD,'سو':GOLD,'جج':GOLD,
  'بغداد':CYAN,'لائق':CYAN,'ذہین':CYAN,'کوفہ':CYAN,'فالو':CYAN,
  'اللہ':GREEN,'سچا':GREEN,'قسم':ORANGE,'خوشی':GREEN,'ماں':PINK,'غم':PINK};
const salawat=words.map((w,i)=>i).filter(i=>words[i][4]==='knew'&&['صلی','اللہ','علیہ','وسلم'].includes(bare(words[i][2])));
function Caption(){
  const t=useT();
  let i=-1;for(let k=0;k<words.length;k++){if(words[k][0]<=t+.03)i=k;else break;}
  if(i<0||t>words[i][1]+.6)return null;
  let [a,,w,who,id]=words[i];let text=bare(w);let big=KEY[text.replace(/[؟!]/g,'')];
  let honor=false;
  if(salawat.includes(i)){honor=true;a=words[salawat[0]][0];text='ﷺ';}
  if(text==='حنیفہ')text='حنیفہؒ';
  if(!text)return null;
  const p=clamp((t-a+.03)/.13);const s=.66+.34*(1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));
  const color=big||(who==='K'?'#ffd9a8':who==='A'?'#e4ffe9':who==='D'?'#d8ecff':'#ffffff');
  return <div dir="rtl" style={{position:'absolute',top:honor?900:852,left:20,right:20,textAlign:'center',transform:`scale(${s}) rotate(${big?(i%2?-2.5:2.5):0}deg)`,
    fontFamily:honor?'Amiri':URDU,fontWeight:700,fontSize:honor?150:big?98:76,lineHeight:honor?1.2:2.1,color,
    WebkitTextStroke:'13px #15100c',paintOrder:'stroke fill',textShadow:'0 9px 16px rgba(0,0,0,.45)'}}>{text}</div>;
}

// ---------------------------------------------------------------- cards at the top of the screen
const PARCH={background:'linear-gradient(160deg,#fbeecb,#e8cd92)',border:'5px solid #8a5a2a',borderRadius:24,color:'#3a2008',boxShadow:'0 18px 40px rgba(0,0,0,.45)',textAlign:'center',fontFamily:URDU,fontWeight:700};
function Card({a,b,top=80,side=80,tilt=-1.5,children,style}){
  const t=useT();const u=span(t,a,b,.3);if(u<=0)return null;const s=.72+.28*Math.min(1,(t-a)/.3);
  return <div dir="rtl" style={{position:'absolute',top,left:side,right:side,padding:'6px 14px 14px',opacity:u,transform:`scale(${s}) rotate(${tilt}deg)`,...PARCH,...style}}>{children}</div>;
}
const L=({s=46,c='#3a2008',h=2.0,children,style})=><div style={{fontSize:s,color:c,lineHeight:h,...style}}>{children}</div>;
function Cards(){
  const t=useT();
  // the two paths of his argument
  const branch=(at,title,col,result,resultAt)=>{const u=clamp((t-at)/.3);return <div style={{flex:1,opacity:u,transform:`translateY(${(1-u)*24}px)`,...PARCH,borderColor:col,padding:'4px 6px 12px'}}>
    <L s={38} c={col}>{title}</L><div style={{opacity:clamp((t-resultAt)/.25)}}><L s={54} c="#a8231a" h={1.1} style={{fontFamily:'sans-serif'}}>✗</L><L s={32}>{result}</L></div></div>;};
  const logic=span(t,S('trap1')+.9,S('mate'),.3);
  const n=Math.round(1+109*clamp((t-S('lashes'))/1.9));
  return <>
    <Card a={S('caliph')+.1} b={S('capital')+.1} side={120}><L s={32} c="#8a5a2a">خلیفہ</L><L s={50}>ابو جعفر المنصور</L></Card>
    <Card a={S('capital')+1.0} b={S('qazi')-.1} side={170}><L s={58}>بغداد</L><L s={30} c="#8a5a2a">نیا دارالحکومت</L></Card>
    <Card a={S('imam')+.2} b={S('other')-.2} side={110}><L s={52} c="#1f5f4a">امام ابو حنیفہؒ</L><L s={30} c="#8a5a2a">کوفہ کے کپڑے کے تاجر</L></Card>
    <Card a={S('round1')-.15} b={S('be')-.05} top={170} side={150} style={{background:'linear-gradient(160deg,#b8231a,#6e100a)',borderColor:'#ffd36a'}}><L s={76} c="#fff4d8">راؤنڈ ۱</L></Card>
    <Card a={S('round2')-.15} b={S('brought')+.3} top={170} side={150} style={{background:'linear-gradient(160deg,#b8231a,#6e100a)',borderColor:'#ffd36a'}}><L s={76} c="#fff4d8">راؤنڈ ۲</L></Card>
    <Card a={S('jhoota')} b={S('coming')+.75} top={60} side={170} tilt={-6} style={{background:'rgba(20,4,4,.82)',borderColor:'#ff4436'}}><L s={96} c="#ff5a4a" h={1.8}>جھوٹا</L></Card>
    {logic>0?<div dir="rtl" style={{position:'absolute',top:70,left:34,right:34,opacity:logic,fontFamily:URDU,fontWeight:700,textAlign:'center'}}>
      <div style={{...PARCH,margin:'0 130px 14px',padding:'0 8px 8px'}}><L s={34}>خلیفہ: «تم جھوٹے ہو»</L></div>
      <div style={{display:'flex',gap:18,alignItems:'stretch'}}>
        {branch(S('trap2'),'اگر میں جھوٹا','#a8231a','قاضی کے لائق نہیں',S('trap2')+2.6)}
        {branch(S('trap3'),'اگر میں سچا','#1f6a3a','قاضی کے لائق نہیں',S('trap4')+2.2)}
      </div></div>:null}
    <Card a={S('mate')} b={S('anyway')-.1} top={130} side={150} tilt={-3}><L s={84} c="#a8231a">شہ مات</L></Card>
    <Card a={S('wait')-.1} b={S('why')+.1} top={220} side={180} tilt={3}><L s={80} c="#a8231a">رکیے!</L></Card>
    <Card a={S('hadith')-.4} b={S('told')-.25} top={250} side={44} tilt={0} style={{padding:'26px 30px 14px'}}>
      <div style={{fontFamily:'Amiri',fontWeight:700,fontSize:56,lineHeight:1.75}}>«مَنْ جُعِلَ قَاضِيًا بَيْنَ النَّاسِ<br/>فَقَدْ ذُبِحَ بِغَيْرِ سِكِّينٍ»</div>
      <div style={{height:3,background:'#8a5a2a',opacity:.5,margin:'14px 90px 0'}}/><L s={28} c="#8a5a2a">سنن ابی داؤد: ۳۵۷۲</L></Card>
    <Card a={S('years')+.1} b={S('years')+2.4} top={90} side={160}><L s={52}>برسوں پہلے</L></Card>
    <Card a={S('lashes')-.15} b={S('said')-.3} top={230} side={190} tilt={0} style={{background:'rgba(18,8,6,.84)',borderColor:'#c2571c'}}>
      <div style={{fontFamily:'Amiri',fontWeight:700,fontSize:150,color:'#ffdcae',lineHeight:1.25}}>{String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])}</div><L s={46} c="#ff8a6a">کوڑے</L></Card>
    <Card a={S('called')+.2} b={S('history')-.05} top={180} side={150} tilt={-4} style={{background:'rgba(20,4,4,.82)',borderColor:'#ff4436'}}>
      <div style={{position:'relative'}}><L s={90} c="#ff5a4a">جھوٹا</L><div style={{position:'absolute',top:'52%',right:'8%',height:12,borderRadius:8,background:'#fff',width:`${clamp((t-S('called')-1.0)/.3)*84}%`}}/></div></Card>
    <Card a={S('history')+1.1} b={S('follow')} top={120} side={170} tilt={0} style={{background:'linear-gradient(160deg,#1f5f4a,#0e3226)',borderColor:'#ffd36a'}}><L s={104} c="#ffd86a">امام</L></Card>
  </>;
}

// ---------------------------------------------------------------- transitions and colour
function Transitions(){
  const t=useT();
  return <>{CUTS.map(([c,kind])=>{
    const len=kind==='bars'?.55:kind==='black'?.42:.38;const d=t-c;if(Math.abs(d)>len)return null;const u=1-Math.abs(d)/len;
    if(kind==='bars'){const k=Math.min(1,u*1.6);return <AbsoluteFill key={c}>
      <AbsoluteFill style={{background:'#07050a',opacity:clamp((u-.55)*2.6)}}/>
      {Array.from({length:9},(_,i)=><div key={i} style={{position:'absolute',left:i*84-6,width:36,height:1280,top:(i%2?1:-1)*(1-k)*1290,background:'linear-gradient(90deg,#0c0b0e,#55525a 45%,#141318)',boxShadow:'0 0 18px rgba(0,0,0,.7)'}}/>)}
      <div style={{position:'absolute',top:330,left:(k-1)*740,width:720,height:34,background:'linear-gradient(#55525a,#141318)'}}/><div style={{position:'absolute',top:900,left:(1-k)*740,width:720,height:34,background:'linear-gradient(#55525a,#141318)'}}/></AbsoluteFill>;}
    const bg=kind==='black'?'#050305':kind==='dust'?'radial-gradient(circle at 50% 50%,#fbe6b8,#b98a4a)':'radial-gradient(circle at 50% 45%,#fffaea,#ffc96a)';
    return <AbsoluteFill key={c} style={{background:bg,opacity:Math.min(1,u*1.5)**1.6}}/>;})}</>;
}
function Overlays(){
  const t=useT();
  const flash=(at,len,col,max=1)=>{const u=1-Math.abs(t-at)/len;return u>0?<AbsoluteFill key={at+col} style={{background:col,opacity:u*u*max}}/>:null;};
  const red='radial-gradient(circle at 50% 45%,rgba(255,60,30,.05) 20%,rgba(200,20,0,.75))';
  return <>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 55%,rgba(10,4,0,.45) 100%)'}}/>
    {flash(S('hook4')+.12,.55,red)}{flash(S('lie')+.14,.6,red)}
    {[0,1,2,3,4,5].map(i=>flash(S('lashes')+.12+i*.31,.14,'#1a0200',.55))}
    {flash(S('wait')+.02,.22,'#ffffff',.7)}
    <AbsoluteFill style={{background:'#000',opacity:clamp((t-(DUR-.45))/.45)}}/>
  </>;
}
function EndCard(){
  const t=useT()-S('follow');if(t<0)return null;
  const u=Math.min(1,t/.5);const done=t>2.9;const press=Math.abs(t-2.9)<.14?.9:1;
  return <AbsoluteFill dir="rtl" style={{alignItems:'center',fontFamily:URDU,fontWeight:700,opacity:u}}>
    <div style={{position:'absolute',top:150,left:40,right:40,textAlign:'center',fontSize:52,color:'#fff',lineHeight:2.1,textShadow:'0 4px 18px rgba(0,0,0,.85)'}}>اماموں کی حکمت کی<br/>مزید کہانیاں</div>
    <div style={{position:'absolute',top:520,fontSize:52,lineHeight:1.9,color:'#fff',background:done?'#56565e':'#e62117',borderRadius:22,padding:'2px 64px 14px',transform:`scale(${(.6+.4*u)*press})`,boxShadow:'0 14px 34px rgba(0,0,0,.4)'}}>{done?'فالو ہو گیا ✓':'فالو کیجیے'}</div>
  </AbsoluteFill>;
}
export function Film({samples=8,shutter=.5,sound=true}){
  const t=useT();
  const froz=span(t,100.85,105.4,.3),past=span(t,167.7,173.85,.05),stop=span(t,S('wait')-.05,S('why')-.3,.1);
  const end=clamp((t-S('follow'))/.6);
  const filter=[froz||stop?`saturate(${1-.62*Math.max(froz,stop)}) contrast(${1+.08*Math.max(froz,stop)})`:'',past?`sepia(${.55*past})`:'',end?`blur(${3*end}px) brightness(${1-.18*end})`:''].join(' ').trim();
  return <AbsoluteFill style={{background:'#000'}}>
    <AbsoluteFill style={{filter:filter||'none'}}><Stage samples={samples} shutter={shutter}/></AbsoluteFill>
    <Overlays/><Transitions/><Cards/><Caption/><EndCard/>
    {sound?<Audio src={staticFile('mix.m4a')}/>:null}
  </AbsoluteFill>;
}

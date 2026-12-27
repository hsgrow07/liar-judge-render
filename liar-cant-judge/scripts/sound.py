"""Procedural ambience and effects under the recorded voiceover -> public/mix.m4a
Run from the project folder:  python scripts/sound.py   (needs numpy, soundfile, ffmpeg)
No music. SFX_GAIN scales everything except the voice."""
import json, os, subprocess
import numpy as np, soundfile as sf
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B=json.load(open(os.path.join(ROOT,'src','beats.json')))
SR=48000; DUR=204.4; N=int(DUR*SR); SFX_GAIN=float(os.environ.get('SFX_GAIN','1'))
rng=np.random.default_rng(7); fx=np.zeros((N,2))
S=lambda k:B[k][0]; E=lambda k:B[k][1]

def t_(d): return np.arange(int(d*SR))/SR
def env(n,a=.01,r=.1):
    e=np.ones(n); A=min(n,int(a*SR)); R=min(n,int(r*SR))
    if A: e[:A]*=np.linspace(0,1,A)
    if R: e[-R:]*=np.linspace(1,0,R)
    return e
def noise(d,lo=20,hi=20000):
    n=int(d*SR); X=np.fft.rfft(rng.standard_normal(n)); f=np.fft.rfftfreq(n,1/SR)
    X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4)
    x=np.fft.irfft(X,n); return x/(np.abs(x).max()+1e-9)
def put(x,at,gain=.2,pan=0.):
    i=int(at*SR); 
    if i>=N: return
    x=x[:N-i]*gain
    fx[i:i+len(x),0]+=x*(1-max(0,pan)); fx[i:i+len(x),1]+=x*(1+min(0,pan))

def whoosh(at,d=.9,g=.16):
    n=int(d*SR); u=np.linspace(0,1,n); x=noise(d,150,900)*(1-u)+noise(d,500,4000)*u
    put(x*np.sin(np.pi*u)**2,at-d*.55,g)
def thud(at,f=70,d=.45,g=.4):
    t=t_(d); x=np.sin(2*np.pi*f*t*(1-.35*t/d))*np.exp(-t*11)+.35*noise(d,40,500)*np.exp(-t*25); put(x*env(len(t),.003,.05),at,g)
def bell(at,f=880,d=2.2,g=.08):
    t=t_(d); x=sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*(1.6+m)) for m,a in ((1,1),(2.01,.45),(2.99,.25),(4.2,.12))); put(x*env(len(t),.004,.3),at,g)
def shimmer(at,d=2.0,g=.05):
    for i in range(14): bell(at+i*d/18,1200+rng.random()*2400,1.1,g*.55)
def click(at,f=1600,g=.2,pan=0.):
    t=t_(.09); put((np.sin(2*np.pi*f*t)+noise(.09,800,6000))*np.exp(-t*70),at,g,pan)
def clang(at,g=.22):
    t=t_(1.4); x=sum(np.sin(2*np.pi*f*t+rng.random()*6)*np.exp(-t*d) for f,d in ((212,3.5),(347,4),(563,5),(911,6),(1490,8),(2380,11)))
    put(x/4*env(len(t),.002,.2),at,g); thud(at,85,.35,g*1.1)
def creak(at,d=.8,g=.07):
    t=t_(d); f=260+110*np.sin(2*np.pi*1.3*t); saw=2*((np.cumsum(f)/SR)%1)-1
    put(saw*(0.5+0.5*np.sin(2*np.pi*23*t))*env(len(t),.1,.2),at,g)
def pop(at,f=520,g=.15):
    t=t_(.22); put(np.sin(2*np.pi*(f+900*t)*t)*np.exp(-t*18),at,g)
def bed(a,b,x,g,fade=1.0):
    n=int((b-a)*SR); x=np.resize(x,n)*env(n,fade,fade); put(x,a,g)
def crowd(a,b,g):   # wordless murmur
    d=b-a; n=int(d*SR); x=np.zeros(n)
    for k in range(5):
        lf=noise(d,.5,4); x+=noise(d,180+k*60,600+k*140)*np.clip(lf*2.2,0,1)
    bed(a,b,x/3,g,.8)
def birds(a,b,g):
    t=a+.3
    while t<b-.3:
        for k in range(int(rng.integers(2,5))):
            u=t_(.09); f=2600+rng.random()*1800
            put(np.sin(2*np.pi*(f*u+4000*u*u))*np.sin(np.pi*u/.09)**2,t+k*.12,g,rng.random()*1.4-.7)
        t+=1.1+rng.random()*2.2
def drips(a,b,g):
    t=a+.6
    while t<b-.3:
        u=t_(.25); put(np.sin(2*np.pi*(900*u+2600*u*u))*np.exp(-u*24),t,g,rng.random()-.5); t+=1.7+rng.random()*2
def crickets(a,b,g):
    t=a
    while t<b-.4:
        u=t_(.36); put(np.sin(2*np.pi*4300*u)*(np.sin(2*np.pi*31*u)>0)*env(len(u),.02,.05),t,g,.4); t+=.75
def heart(a,b,g):
    t=a
    while t<b: thud(t,52,.25,g); thud(t+.24,46,.25,g*.7); t+=1.0

# ---- ambience per place
for a,b in ((0,19.3),(46,77.3),(88.8,100.8),(105.3,129.6),(150.5,160.7),(192.5,197)):
    bed(a,b,noise(8,60,320),.018); crowd(a,b,.008)
birds(0,1.8,.02); birds(19.4,31,.015); birds(35.4,44,.022); birds(197.5,204,.02)
bed(19,35.4,noise(10,120,700),.03)
crowd(35.2,45.2,.05); crowd(167.8,173.8,.025); crowd(186.1,192.4,.06)
for a,b in ((77.5,88.7),(129.8,150.4),(160.8,167.7),(173.9,177.5)):
    bed(a,b,noise(9,50,240),.035); drips(a,b,.035)
crickets(177.7,185.9,.008); bed(177.6,186,noise(6,80,300),.015)

# ---- moments
whoosh(1.2,1.4,.2); pop(S('hook1')+1.9,420,.08); whoosh(S('hook2'),.6,.1)
thud(S('hook4'),62,.7,.42); thud(S('hook5')+2.6,90,.3,.18)
whoosh(19.0,1.4,.18); creak(19.5,.5,.03); click(20.6,500,.08); click(21.2,460,.08)
whoosh(22.0,1.0,.14); pop(S('caliph')+.1); whoosh(25.0,1.2,.15); bell(S('capital')+2.2,660,1.8,.05); whoosh(27.8,1.2,.16)
for i in range(9): click(26.6+i*.17,900+rng.random()*600,.04,rng.random()-.5)   # builders
whoosh(32.4,1.0,.18); whoosh(33.6,1.6,.13); whoosh(35.0,.8,.14); pop(S('imam')+.2)
for i in range(7): thud(39.0+i*.22,120,.12,.1)
pop(41.42,520); pop(42.15,660); pop(42.85,800); shimmer(43.3,.8,.04); whoosh(45.0,1.5,.2)
thud(S('round1'),75,.6,.3); bell(S('round1'),520,1.6,.07)
whoosh(S('no')-.15,.4,.12); thud(S('no'),80,.4,.2)
thud(52.6,66,.45,.22); thud(57.85,66,.45,.22); whoosh(61.1,.5,.1)
for i in range(3): pop(73.9+i*.18,340+i*50,.09)
for i in range(26): bell(74.1+rng.random()*1.7,2100+rng.random()*900,.25,.018)
click(75.55,2500,.2); noise_=noise(.25,900,7000); put(noise_*np.linspace(1,0,len(noise_)),75.55,.12)
for at in (77.45,129.75): whoosh(at,.5,.14); clang(at+.02,.26)
thud(S('jhoota'),48,1.2,.34); bell(S('jhoota'),196,2.4,.06)
thud(S('round2'),75,.6,.3); bell(S('round2'),520,1.6,.07)
creak(86.0,.9,.09); clang(86.05,.06)
for i in range(6): click(87.0+i*.34,180,.14)
whoosh(88.75,.8,.18); shimmer(S('like')+.1,.9,.025)
thud(S('lie'),55,1.0,.5); clang(S('lie')+.02,.07)
heart(101.0,105.0,.15); bed(100.85,105.3,noise(5,3000,7000),.002,.4)
pop(S('trap1')+.9,600,.08); pop(S('trap2'),700,.1); click(S('trap2')+2.6,300,.22); pop(S('trap3'),700,.1); click(S('trap4')+2.2,300,.22)
whoosh(124.2,.6,.14); click(S('mate')+.4,420,.4); thud(S('mate')+.5,110,.3,.25); shimmer(S('mate')+.6,1.0,.035)
whoosh(127.3,.5,.1); thud(S('wait'),60,.8,.4); whoosh(132.6,.9,.1)
whoosh(143.6,2.0,.15); shimmer(S('hadith')-.4,2.4,.035); bell(S('hadith'),392,4.0,.05); bed(143.5,150.4,noise(7,200,900),.016)
whoosh(150.45,.8,.18); thud(157.7,66,.45,.22); whoosh(160.75,.6,.12)
bell(164.5,330,3.5,.05); shimmer(164.6,2.0,.028)
whoosh(167.7,.9,.18); creak(172.4,.5,.03)
for i in range(6): thud(S('lashes')+.12+i*.31,95,.22,.3)     # dull, distant; nothing is shown
whoosh(177.55,.9,.12)
whoosh(186.0,.8,.18)
for i in range(18): creak(186.3+i*.3,.18,.035)
for i in range(8): click(189.6+i*.33,200,.1)
whoosh(192.45,.8,.16); whoosh(S('called')+1.1,.35,.12)
shimmer(S('history')+1.1,1.8,.045); bell(S('history')+1.1,523,3.5,.07); whoosh(198.5,1.8,.17)
pop(S('follow')+.2,520,.1); click(S('follow')+2.9,1900,.3); bell(S('follow')+2.95,1320,1.4,.07)

# ---- mix: the voice keeps its own dynamics; the whole mix is raised to -13 LUFS
vo,sr=sf.read(os.path.join(ROOT,'public','vo.wav'),always_2d=True)
assert sr==SR, 'voiceover must be 48 kHz'
if vo.shape[1]==1: vo=np.repeat(vo,2,axis=1)
mix=fx*SFX_GAIN; n=min(len(vo),N); mix[:n]+=vo[:n,:2]
tmp=os.path.join(ROOT,'public','_mix.wav'); sf.write(tmp,mix,SR,subtype='FLOAT')
subprocess.run(['ffmpeg','-v','error','-y','-i',tmp,'-af','volume=9.6dB,alimiter=limit=0.84:attack=3:release=60:level=false','-ar',str(SR),'-c:a','aac','-b:a','192k',os.path.join(ROOT,'public','mix.m4a')],check=True)
os.remove(tmp)
print('wrote public/mix.m4a')

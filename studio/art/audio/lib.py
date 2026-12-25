"""Gravetide sound design kit. All arrays float32, 44.1 kHz, mono (n,) or stereo (n,2)."""
import os,glob,functools,json,numpy as np,soundfile as sf,soxr
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve,resample_poly,stft,istft
SR=44100; B='/tmp/snd/src/'; USED={}; CUR=[None]
_ix={os.path.basename(p)[:-4].rsplit('-',1)[-1]:p for p in glob.glob(B+'rezsfx/packs/field/audio/*.ogg')}
def db(x): return 10**(x/20)
def note(p): USED.setdefault(CUR[0],set()).add(p.replace(B,''))
@functools.lru_cache(400)
def _ld(p,st=False):
    x,sr=sf.read(p,dtype='float32',always_2d=True)
    if sr!=SR: x=soxr.resample(x,sr,SR).astype('f4')
    return x if st else x.mean(1)
def ld(p,st=False): note(p); return _ld(p,st).copy()
def F(i): return ld(_ix[str(i)])                       # field recording by freesound number
def G(n): return ld(B+'rezsfx/packs/game/audio/'+n+'.ogg')   # CC0 effect packs
def BL(n,st=True): return ld(B+'blanket_cc0/'+n+'.ogg',st)
def V(n,st=False): return ld(B+'VSCO-2-CE/'+n,st)
def C(n,st=False): return ld(B+'VCSL/'+n,st)
n_=lambda t:int(round(t*SR))
def cut(x,t0,d=None): a=n_(t0); return x[a:] .copy() if d is None else x[a:a+n_(d)].copy()
def _f(x,ty,f,o=2): return sosfilt(butter(o,np.clip(f,10,21000) if np.ndim(f)==0 else f,ty,fs=SR,output='sos'),x,axis=0).astype('f4')
def hp(x,f,o=2): return _f(x,'highpass',f,o)
def lp(x,f,o=2): return _f(x,'lowpass',f,o)
def bp(x,a,b,o=2): return _f(x,'bandpass',[a,b],o)
def bell(x,f,g,q=1.): # peaking eq
    A=10**(g/40); w=2*np.pi*f/SR; al=np.sin(w)/(2*q); c=np.cos(w); s=np.array([[1+al*A,-2*c,1-al*A,1+al/A,-2*c,1-al/A]]); return sosfilt(s/s[0,3],x,axis=0).astype('f4')
def sp(x,r): # varispeed: r .5 is an octave down and twice as long
    return x if abs(r-1)<1e-4 else soxr.resample(x,SR*r,SR).astype('f4')
def st(s): return 2**(s/12)
def stre(x,f,semi=0): # time stretch by f (2 is twice as long)
    from pedalboard import time_stretch
    y=time_stretch(np.atleast_2d(x.T).astype('f4'),SR,stretch_factor=1/f,pitch_shift_in_semitones=semi); return y[0] if x.ndim==1 else y.T
def fade(x,a=.002,r=.01): 
    x=x.copy(); n=len(x); a=min(n_(a),n); r=min(n_(r),n); w=np.ones(n,'f4')
    if a>0: w[:a]*=np.sin(np.linspace(0,np.pi/2,a))**2
    if r>0: w[-r:]*=np.cos(np.linspace(0,np.pi/2,r))**2
    return x*(w if x.ndim==1 else w[:,None])
def env(x,pts): # breakpoints (time, dB)
    t=np.arange(len(x))/SR; g=db(np.interp(t,[p[0] for p in pts],[p[1] for p in pts])).astype('f4'); return x*(g if x.ndim==1 else g[:,None])
def dec(x,t60,h=0): t=np.maximum(0,np.arange(len(x))/SR-h); g=(10**(-3*t/t60)).astype('f4'); return x*(g if x.ndim==1 else g[:,None])
def pk(x,g=0): m=np.abs(x).max(); return x*(db(g)/m) if m>0 else x
def rm(x,g=-20): # by loudness of the loud part
    m=x if x.ndim==1 else x.mean(1); w=n_(.02); e=np.sqrt(np.convolve(m**2,np.ones(w)/w,'valid')[::w//2]); r=np.sqrt(np.mean(np.sort(e)[-max(1,len(e)//3):]**2)); return x*(db(g)/(r+1e-9))
def sat(x,d=2.): return (np.tanh(x*d)/np.tanh(d)).astype('f4')
def rev(x): return x[::-1].copy()
def ons(x,k=3.,gap=.06): # onset times
    e=np.abs(hp(x,150)); w=n_(.003); e=np.maximum.reduceat(e,np.arange(0,len(e),w)); L=np.convolve(e,np.ones(20)/20)[:len(e)]; out=[]; th=e.max()*.12; last=-9
    for i in range(1,len(e)):
        b=e[max(0,i-8):i].mean() if i>1 else 0
        if e[i]>th and e[i]>k*b+1e-4 and i*w/SR-last>gap: out.append(i*w/SR); last=i*w/SR
    return out or [0.]
def hit(x,i=0,d=.4,r=None,pre=.0012): # i-th blow of a recording, tight to its transient
    o=ons(x); t=o[min(i,len(o)-1)] if isinstance(i,int) else i; a=max(0,n_(t)-n_(.004)); y=x[a:a+n_(d+.02)]
    e=np.abs(y); th=e[:n_(.03)].max()*.18; j=int(np.argmax(e>th)); y=y[max(0,j-n_(pre)):]; return fade(y[:n_(d)],pre*.6,r or d*.5)
def loud(x,t0=0): # time of the loudest 60 ms
    m=x if x.ndim==1 else x.mean(1); w=n_(.06); e=np.convolve(m**2,np.ones(w),'valid')[::200]; return np.argmax(e)*200/SR
def dn(x,a=0,b=.2,amt=1.6,fl=.08): # spectral gate: noise print taken between a and b seconds, or the quietest tenth when a is None
    f,t,Z=stft(x,SR,nperseg=1024,noverlap=768); M=np.abs(Z)
    N=np.percentile(M,12,axis=1)[:,None]*1.25 if a is None else M[:,int(a*SR/256):max(int(b*SR/256),int(a*SR/256)+2)].mean(1)[:,None]
    g=np.clip((M-amt*N)/(M+1e-9),fl,1); g=(np.pad(g,((0,0),(1,1)),'edge')[:,:-2]+g+np.pad(g,((0,0),(1,1)),'edge')[:,2:])/3
    return istft(Z*g,SR,nperseg=1024,noverlap=768)[1][:len(x)].astype('f4')
def sub(f0,f1,d,st_=.08,a=.002,ph=0): t=np.arange(n_(d))/SR; f=f1+(f0-f1)*np.exp(-t/st_); y=np.sin(2*np.pi*np.cumsum(f)/SR+ph)*np.exp(-t*4.2/d); return fade(y.astype('f4'),a,.02)
def tone(parts,d,a=.004): # quiet pure partials under a recording, for pitch only
    t=np.arange(n_(d))/SR; y=sum(v*np.sin(2*np.pi*f*t+i)*np.exp(-t*6.9/q) for i,(f,v,q) in enumerate(parts)); return fade(y.astype('f4'),a,.02)
def f0(x,lo=60,hi=3000,t0=.03,d=.8): # strongest partial
    m=x if x.ndim==1 else x.mean(1); y=m[n_(t0):n_(t0+d)]; y=y*np.hanning(len(y)); N=2**19; S=np.abs(np.fft.rfft(y,N)); q=np.fft.rfftfreq(N,1/SR); k=(q>lo)&(q<hi); return q[k][np.argmax(S[k])]
def tune(x,f,lo=60,hi=3000,t0=.03,d=.8): return sp(x,f/f0(x,lo,hi,t0,d))
N=lambda s:293.6648*2**(s/12)   # semitones from D4
rng=np.random.default_rng(7)
def seed(s): global rng; rng=np.random.default_rng(s)
def ru(a,b): return float(rng.uniform(a,b))
def grain(x,d,n,gl=(.02,.09),pit=(.8,1.25),amp=lambda u:1,pan=.7,tl=(0,1)): # scatter small pieces of a recording: spray, grit, debris
    out=np.zeros((n_(d)+n_(gl[1]*3),2),'f4'); m=x if x.ndim==1 else x.mean(1)
    for i in range(n):
        u=(i+ru(0,1))/n; L=ru(*gl); a=int(ru(tl[0],tl[1])*max(1,len(m)-n_(L*1.4)-2)); g=fade(sp(m[a:a+n_(L)],ru(*pit)),.0015,L*.6); p=ru(-pan,pan); s=n_(u*d); g=g*amp(u)*ru(.35,1); e=min(len(out),s+len(g)); g=g[:e-s]
        out[s:e,0]+=g*np.cos((p+1)*np.pi/4); out[s:e,1]+=g*np.sin((p+1)*np.pi/4)
    return out
class Mix:
    def __init__(s,d): s.x=np.zeros((n_(d),2),'f4')
    def __call__(s,y,t=0,g=0,p=0,w=0): # add at t seconds, g dB, pan p, w: widen a mono layer
        a=n_(t); y=np.asarray(y,'f4')
        if y.ndim==1:
            if w: k=n_(.0007+.009*w); r=np.concatenate([np.zeros(k,'f4'),y])[:len(y)]; y=np.stack([y,.5*y+.5*r if w<.3 else r],1)
            else: y=np.stack([y,y],1)
        if p: y=y*np.array([np.cos((p+1)*np.pi/4),np.sin((p+1)*np.pi/4)],'f4')*1.414
        e=min(len(s.x),a+len(y)); 
        if e>a: s.x[a:e]+=y[:e-a]*db(g)
        return s
# ---------- rooms: noise with its own decay in each band, plus placed early reflections
def ir(bands,early,d,pre=.0,sd=1,wid=1.):
    r=np.random.default_rng(sd); n=n_(d); t=np.arange(n)/SR; o=np.zeros((n,2),'f4')
    for lo,hi,rt,g in bands:
        z=r.standard_normal((n,2)).astype('f4'); m=z.mean(1,keepdims=True); z=m+(z-m)*wid; z=bp(z,lo,hi) if lo>30 else lp(z,hi); z/=np.sqrt((z**2).mean()); b=np.clip((t-pre)/.04,0,1)**.7; o+=z*(db(g)*b*10**(-3*np.maximum(0,t-pre)/rt))[:,None].astype('f4')
    o*=.012
    for tt,g,f,p in early: k=n_(tt); w=lp(np.r_[1,np.zeros(400)].astype('f4'),f); w=np.convolve(w,r.standard_normal(90)*np.exp(-np.arange(90)/25)*.5+np.r_[1,np.zeros(89)])[:480]; e=min(n,k+len(w)); o[k:e,0]+=w[:e-k]*db(g)*np.cos((p+1)*np.pi/4); o[k:e,1]+=w[:e-k]*db(g)*np.sin((p+1)*np.pi/4)
    o=fade(o,0,.3*d); return o/np.sqrt((o**2).sum()/2)
IR=dict(
 flats=ir([(20,160,1.6,-9),(160,500,2.4,-1),(500,1400,1.9,-4),(1400,4000,.9,-9),(4000,9000,.35,-16)],[(.011,-9,3800,-.2),(.074,-15,1900,.5),(.121,-19,1300,-.6),(.205,-24,900,.3)],3.6,pre=.03,sd=3),
 far=ir([(20,160,2.6,-8),(160,500,4.6,2),(500,1400,2.8,-2),(1400,3500,1.1,-9)],[(.17,-15,900,.6),(.31,-19,700,-.7)],6,pre=.07,sd=5),
 room=ir([(80,300,.28,0),(300,1200,.32,0),(1200,5000,.22,-3),(5000,11000,.12,-9)],[(.0042,-7,5000,-.4),(.0071,-9,4200,.5),(.0113,-11,3600,-.2),(.0176,-14,3000,.6)],.5,pre=.003,sd=9,wid=.8),
 hall=ir([(20,160,2.4,-9),(160,500,3.8,0),(500,1500,3.2,0),(1500,4500,1.9,-4),(4500,10000,.7,-11)],[(.021,-11,4000,-.6),(.037,-12,3500,.7),(.058,-14,3000,-.3)],5,pre=.018,sd=11),
 deep=ir([(20,120,4,-4),(120,400,5.5,2),(400,1000,3.2,-4),(1000,2200,1.2,-14)],[],7,pre=.05,sd=13))
def verb(x,room='flats',wet=-12,dry=0,tail=None,pre=0):
    y=x if x.ndim==2 else np.stack([x,x],1); y=fade(y,0,min(.6,len(y)/SR*.22)); I=IR[room]; T=n_(tail) if tail else len(I); 
    if pre: I=np.concatenate([np.zeros((n_(pre),2),'f4'),I])
    z=np.stack([fftconvolve(y[:,c],I[:,c]) for c in (0,1)],1).astype('f4'); L=min(len(z),len(y)+T); o=np.zeros((L,2),'f4'); o[:min(L,len(y))]=y[:L]*db(dry); return o+z[:L]*db(wet)*1.6
# ---------- measuring and finishing
_K=None
def kw(x):
    # K weighting at 44.1 kHz (BS.1770)
    def bi(fc,Gn,Q,ty):
        K=np.tan(np.pi*fc/SR); 
        if ty: Vh=10**(Gn/20); Vb=Vh**.4996667741545416; a=1+K/Q+K*K; return np.array([[ (Vh+Vb*K/Q+K*K)/a,2*(K*K-Vh)/a,(Vh-Vb*K/Q+K*K)/a,1,2*(K*K-1)/a,(1-K/Q+K*K)/a]])
        a=1+K/Q+K*K; return np.array([[1,-2,1,1,2*(K*K-1)/a,(1-K/Q+K*K)/a]])
    return sosfilt(np.vstack([bi(1681.974450955533,3.999843853973347,.7071752369554196,1),bi(38.13547087602444,0,.5003270373238773,0)]),x,axis=0)
def mlufs(x): # loudest 400 ms
    y=x if x.ndim==2 else np.stack([x,x],1)/1.; w=n_(.4); y=np.pad(kw(y),((0,w),(0,0))); c=np.cumsum((y**2).sum(1)); e=(c[w:]-c[:-w])[::441]/w; return -.691+10*np.log10(e.max()+1e-12)
def ilufs(x):
    y=kw(x if x.ndim==2 else np.stack([x,x],1)); w=n_(.4); h=n_(.1); c=np.r_[0,np.cumsum((y**2).sum(1))]; i=np.arange(0,len(y)-w,h); e=(c[i+w]-c[i])/w; L=-.691+10*np.log10(e+1e-12); g=e[L>-70]; 
    if not len(g): return -99
    t=-.691+10*np.log10(g.mean())-10; return -.691+10*np.log10(e[L>max(-70,t)].mean())
def tpk(x): return 20*np.log10(np.abs(resample_poly(x,4,1,axis=0)).max()+1e-9)
def limit(x,c=-1.5,rel=.06): # look-ahead peak limiter
    th=db(c); y=x if x.ndim==2 else x[:,None]; p=np.abs(resample_poly(y,2,1,axis=0)).max(1); p=np.maximum(p[::2],p[1::2])[:len(y)]; g=np.minimum(1,th/(p+1e-9)); w=n_(.0025)
    from scipy.ndimage import minimum_filter1d,uniform_filter1d
    g=minimum_filter1d(g,2*w+1); a=np.exp(-1/(rel*SR)); o=np.empty_like(g); s=1.
    for i,v in enumerate(g): s=v if v<s else 1-(1-s)*a if 1-(1-s)*a<v else v; o[i]=s
    o=uniform_filter1d(o,w); y=y*o[:,None].astype('f4'); return y if x.ndim==2 else y[:,0]
def trim(x,th=-62,mx=None): # drop the silent end, ease the last part out
    m=np.abs(x).max(1) if x.ndim==2 else np.abs(x); t=m.max()*db(th); k=np.nonzero(m>t)[0]; e=min(len(x),(k[-1] if len(k) else 0)+n_(.01)); 
    if mx: e=min(e,n_(mx))
    return fade(x[:e],0,min(.35*e/SR,.5 if e>n_(1) else .12))
def balance(x,D): # split at 150 Hz and turn the bottom down until the rest is at most D dB under the whole
    lo_=sosfiltfilt(butter(2,150,fs=SR,output='sos'),x,axis=0).astype('f4'); hi=x-lo_; g=0
    while g>-20 and mlufs(hi+lo_*db(g))-mlufs(hp(hi+lo_*db(g),250,4))>D: g-=1
    return hi+lo_*db(g),g
def presence(x,A): # bring 2-7 kHz up to A dB under the whole, by a shelf of at most 9 dB
    b=lambda y: mlufs(bp(y,2000,7000,2)); h=x-sosfiltfilt(butter(1,2300,fs=SR,output='sos'),x,axis=0).astype('f4'); g=0
    while g<9 and b(x+h*(db(g)-1))-mlufs(x)<A: g+=1
    return x+h*(db(g)-1)
GAINS={}
def done(x,L,mono=True,mx=None,lo=28,c=-1.5,D=5.,A=None): # to a loudness, peak safe, no DC
    if isinstance(x,Mix): x=x.x
    x=hp(x,lo); x,g=balance(x,D); GAINS[CUR[0]]=g; x=presence(x,A) if A else x; x=trim(x,mx=mx,th=-50 if mono else -46)
    if mono and x.ndim==2: x=x.mean(1)
    for _ in range(3): x=limit(x*db(min(40,L-mlufs(x))),c)
    x=x.copy(); k=n_(.0006); x[:k]*=np.linspace(0,1,k) if x.ndim==1 else np.linspace(0,1,k)[:,None]; return x.astype('f4')
_gl=sorted(os.path.basename(p)[:-4] for p in glob.glob(B+'rezsfx/packs/game/audio/*.ogg'))
def GG(pre,i): L=[n for n in _gl if n.startswith(pre)]; return G(L[i%len(L)])
def VG(pat,i=0,st=False): L=sorted(glob.glob(B+'VSCO-2-CE/'+glob.escape(pat).replace('[*]','*'))); return ld(L[i%len(L)],st)
def CG(pat,i=0,st=False): L=sorted(glob.glob(B+'VCSL/'+glob.escape(pat).replace('[*]','*'))); return ld(L[i%len(L)],st)

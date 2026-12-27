"""Real instruments for the score's layers and the bosses' motifs: a small sampler over VSCO 2 CE and VCSL (both CC0, https://github.com/sgossner). Notes are MIDI numbers, D4 = 62.
Clone both, blobless and sparse, into /tmp/snd/src (SOURCES.md)."""
import re,warnings; warnings.filterwarnings('ignore')
from lib import *
P='C C# D D# E F F# G G# A A# B'.split()
def midi(name): m=re.search(r'_ ?([A-G]#?)(\d)(?=[_.])',name); return P.index(m[1])+12*int(m[2])+12 if m else None
CACHE='/tmp/snd/pitch.json';_f=json.load(open(CACHE)) if os.path.exists(CACHE) else {}
def heard(p): # the note a recording really has, by ear of pyin; None if it cannot tell
    k=p.replace(B,'')
    if k not in _f:
        import librosa; x=ld(p); y=x[n_(.12):n_(1.4)]; f=librosa.pyin(y,fmin=28,fmax=2100,sr=SR,frame_length=4096)[0]; f=f[np.isfinite(f)]; _f[k]=float(69+12*np.log2(np.median(f)/440)) if len(f)>8 else None; json.dump(_f,open(CACHE,'w'))
    return _f[k]
class I: # an instrument: the files that match, the nearest one is moved to the note. Libraries name their octaves differently, so the octave is measured once for each instrument
    def __init__(s,pat):
        s.L=sorted(glob.glob(B+pat)); assert s.L,pat; s.n=[midi(os.path.basename(p)) for p in s.L]; o=[heard(s.L[i])-s.n[i] for i in np.linspace(0,len(s.L)-1,min(7,len(s.L))).astype(int) if s.n[i] is not None and heard(s.L[i])]; s.oct=12*round(float(np.median(o))/12); s.m=[(n or 0)+s.oct for n in s.n]
    def true(s,i): q=heard(s.L[i]); r=(q-s.m[i]+6)%12-6 if q else 0; return s.m[i]+(r if abs(r)<.8 else 0)
    def __call__(s,note,d=None,rr=0,a=.004,r=.08,st_=False,from_=None): # note may be a fraction
        k=min(abs(m-note) for m in s.m); C=[i for i,m in enumerate(s.m) if abs(m-note)<=k+.01]; i=C[rr%len(C)]; x=ld(s.L[i],st_); m=np.abs(x if x.ndim==1 else x.mean(1)); on=int(np.argmax(m>m.max()*(.06 if from_ is None else .3))); x=x[max(0,on-n_(.004)) if from_ is None else n_(from_):]
        x=sp(x,st(note-s.true(i)))
        if d is not None:
            if len(x)<n_(d): x=longer(x,n_(d))
            x=x[:n_(d)]
        return fade(x,a,r)
def longer(x,n): # hold a note longer than it was played: its steady middle laid over itself
    a,b=int(len(x)*.3),int(len(x)*.8); k=int((b-a)*.35); y=x[:b]; up=np.sin(np.linspace(0,np.pi/2,k)).astype('f4'); dn_=np.cos(np.linspace(0,np.pi/2,k)).astype('f4')
    if x.ndim==2: up=up[:,None]; dn_=dn_[:,None]
    while len(y)<n: s=x[a:b].copy(); s[:k]*=up; y=y.copy(); y[-k:]*=dn_; z=np.zeros((len(y)+len(s)-k,)+x.shape[1:],'f4'); z[:len(y)]=y; z[-len(s):]+=s; y=z
    return y
def nrm(x,g=-20): return x*db(g-mlufs(x)) # by its loudest 400 ms
VS='VSCO-2-CE/Strings/'; 
def narrow(x,k=.5): m=x.mean(1,keepdims=True); return m+(x-m)*k # keep a wide room from cancelling itself on a phone's one speaker

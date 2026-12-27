"""The layers over each cue: pulse (deep hand drum, bass drum, plucked double bass) and tension (cello strokes, tremolo strings, a low horn swell).
  python3 studio/art/key/layers.py [map0 map1 map3 boss]
Played from recorded instruments (CC0, see studio/art/audio/SOURCES.md) onto the cue's own beat, on the notes its own bass has, and written the same length as the cue, so that the game can start the three together.
Suno cues hold a strict tempo; the grid below was measured (loops.json: bpm, beats). Taking a finished mix apart (HPSS) was tried first and smears; see MUSIC.md."""
import sys,os,json,subprocess
A=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,A+'/../audio')
from inst import *; import librosa
D=os.path.abspath(A+'/../../../assets/mus')+'/'; NM='C C# D Eb E F F# G Ab A Bb B'.split()
def rd(k): r=subprocess.run(['ffmpeg','-v','error','-i',D+k+'.mp3','-ac','2','-ar','44100','-f','f32le','-'],capture_output=True).stdout; return np.frombuffer(r,np.float32).reshape(-1,2).copy()
def enc(x,k,q): 
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ac',str(1 if x.ndim==1 else 2),'-ar','44100','-i','-','-map_metadata','-1','-c:a','libmp3lame','-b:a',q,D+k+'.mp3'],input=x.astype('f4').tobytes(),check=True); return os.path.getsize(D+k+'.mp3')//1024
def grid(x,bpm,beats): # exact tempo near bpm, where the eighths fall, which of them is the first of a bar, and where in the bar the cue itself leans
    y=librosa.resample(x.mean(1),orig_sr=SR,target_sr=22050); h=128; f=22050/h; on=librosa.onset.onset_strength(y=y,sr=22050,hop_length=h); lo=librosa.onset.onset_strength(y=lp(librosa.resample(y,orig_sr=22050,target_sr=SR),160,4)[::2].astype('f4'),sr=22050,hop_length=h,n_mels=16,fmax=300); n=np.arange(len(on))/f
    z=lambda b:(on*np.exp(-2j*np.pi*n*b*2/60)).sum(); R=np.arange(bpm-.15,bpm+.15,.002); b=R[int(np.argmax([abs(z(q)) for q in R]))]; e=30/b; t0=(-np.angle(z(b))/(2*np.pi))%1*e; N=beats*2
    def prof(o): v=[np.mean([o[max(0,int(t*f)-4):int(t*f)+5].max() for t in np.arange(t0+q*e,len(y)/22050-.1,e*N)]) for q in range(N)]; return np.array(v)/np.mean(v)
    s=prof(on)*prof(lo)**1.2; first=int(np.argmax(s)); return b,e,t0+first*e-e*N,np.roll(s,-first) # may start before 0
def roots(x,T): # the bass note under each half bar, held steady unless the cue is sure
    y=librosa.resample(x.mean(1),orig_sr=SR,target_sr=11025); C=np.abs(librosa.cqt(y,sr=11025,hop_length=256,fmin=librosa.midi_to_hz(26),n_bins=30,bins_per_octave=12)); f=11025/256; ok=[2,9,10,5,7,0,4]; out=[]; H=np.zeros(12)
    for a,b in T:
        c=np.zeros(12); s=C[:,max(0,int(a*f)):max(1,int(b*f))]; s=s.mean(1) if s.shape[1] else np.zeros(30)
        for i,v in enumerate(s): c[(26+i)%12]+=v*(1 if i<20 else .5)
        c/=c.max()+1e-9; w=np.array([c[p]+(.25 if p==2 else 0)-(0 if p in ok else 9) for p in range(12)])
        if out: w[out[-1]]+=.15
        out.append(int(np.argmax(w)))
    return out
def third(x,T): # which of the chord notes the cue has above: (note class, ...) strongest first, D minor only
    y=librosa.resample(x.mean(1),orig_sr=SR,target_sr=22050); C=librosa.feature.chroma_cqt(y=y,sr=22050,hop_length=512,fmin=librosa.midi_to_hz(50),n_octaves=4); f=22050/512; out=[]
    for a,b in T: c=C[:,max(0,int(a*f)):max(1,int(b*f))]; c=c.mean(1) if c.shape[1] else np.ones(12); out.append([p for p in np.argsort(-c) if p in (2,5,9,10,0,7,4)])
    return out
def build(k,J):
    x=rd(k); g=J[k]; L=len(x)/SR; bpm,e,t0,lean=grid(x,g['bpm'],g['beats']); N=g['beats']*2; bar=e*N; B_=k=='boss'; seed(sum(map(ord,k)))
    bars=[t0+i*bar for i in range(int((L-t0)/bar)+1)]; H=[(t+j*bar/2,t+(j+1)*bar/2) for t in bars for j in (0,1)]; R=roots(x,H); U=third(x,[(bars[i],bars[i]+2*bar) for i in range(0,len(bars),2)])
    n0=int(np.argmin([abs(t-g['in']) for t in bars]))%4 # phrases of four bars, counted from where the loop comes back in
    top=[0]+sorted([i for i in np.argsort(-lean) if i!=0][:3 if B_ else 2]); print(k,'bpm',round(bpm,3),'first bar',round(t0,3),'leans on',top,'of',N,'| bass',''.join(NM[r]+' ' for r in R[::2][:24]),flush=True)
    big=glob.glob(B+'VSCO-2-CE/VSCO 1 Percussion/drums/other/ethnic/giant/'+('mallet/*_f*.wav' if B_ else 'hand/*_mp_*.wav')); bd=sorted(glob.glob(B+'VSCO-2-CE/VSCO 1 Percussion/drums/bass/'+('bdrum_f_*.wav' if B_ else 'bdrum_mp_*.wav')))
    big=[nrm(hit(ld(p),0,1.6,1.2),-20) for p in sorted(big)]; bd=[nrm(hit(ld(p),0,1.8,1.4),-20) for p in bd]; pz=I(VS+'Solo Contrabass/Pizz/*_v1_*.wav'); low=lambda r:(38 if r==2 else 26+((r-2)%12) if (r-2)%12>6 else 38+((r-2)%12)) # D2 A1 Bb1 C2, E2 F2 G2
    W=lambda t:max(0,t+ru(-.004,.004)); pu=Mix(L); Z={}
    for i,t in enumerate(bars):
        for q in top:
            u=t+q*e
            if u<0 or u>L-.3: continue
            v=(0 if q==0 else -4.5)+ru(-1.2,.6); r=R[min(len(R)-1,i*2+(q>=N/2))]; m=low(r); pu(big[int(ru(0,len(big)))],W(u),v-3,-.08)
            if q==0: pu(bd[i%len(bd)],W(u),v+(1 if B_ else -1))
            n=(m,i%2); Z.setdefault(n,nrm(pz(m,2.2,rr=i%2,r=.5),-20)); pu(lp(Z[n],2400,1),W(u),v+(1 if B_ else 0),.1)
    pu=verb(pu.x,'flats',-15,tail=1.5)[:len(x)]
    ce=I(VS+'Cello Section/spic/*_v1_*.wav'); tv=I(VS+'Violin Section/Trem/*_v1.wav'); ta=I(VS+'Viola Section/trem/*_v1_*.wav'); hn=I('VSCO-2-CE/Brass/F Horn/sus/*_v1_*.wav'); cb=I(VS+'Solo Contrabass/SusNV/*_v1_*.wav'); te=Mix(L); Y={}
    for i,t in enumerate(bars): # short strokes on every eighth, leaning where the cue leans
        for q in range(N):
            u=t+q*e
            if u<0 or u>L-.3: continue
            r=R[min(len(R)-1,i*2+(q>=N/2))]; m=low(r)+12; n=(m,(i*N+q)%2); Y.setdefault(n,nrm(ce(m,.55,rr=n[1],r=.25),-20)); te(Y[n],W(u),(-3 if q in top else -8)+ru(-1,1)+(1.5 if (i-n0)%4==3 else 0),-.25,.2)
    for j,i in enumerate(range(0,len(bars),2)): # two bars at a time: two notes the cue already has, swelling over four
        t=bars[i]; d=2*bar+.5; ph=((i-n0)%4)//2; two=U[j][:2]; pts=[(0,-60),(.35,-9 if ph==0 else -4),(2*bar,-3 if ph==0 else 0),(d,-60)]
        for h_,(ins,base,p,g_) in enumerate(((ta,62,-.35,-5),(tv,69,.35,-7))):
            pc=two[h_%len(two)]; m=base+((pc-base)%12); s=nrm(ins(m,d,rr=ph,from_=.4,r=.3),-20); s=env(s,pts); a=max(0,-t); te(s[n_(a):],max(0,t),g_,p,.25)
        r=R[min(len(R)-1,i*2)]; m=low(r); s=nrm(cb(m,d,rr=0,from_=.3,r=.3),-20); a=max(0,-t); te(env(s,pts)[n_(a):],max(0,t),-6)
        if ph==1: s=nrm(hn(m+12,d,from_=.2,r=.3),-20); te(lp(env(s,[(0,-60),(bar,-14),(2*bar,0),(d,-60)]),1500,1)[n_(a):],max(0,t),-7,.15,.3)
    te=narrow(verb(hp(te.x,45),'flats',-13,tail=1.8)[:len(x)],.6)
    # levels: the cue as it is, the whole a little over it. Everything is measured inside the loop
    a,b=n_(g['in']),n_(g['out']); base=ilufs(x[a:b]); out={}
    for nm,s,want in (('pulse',pu,-9 if B_ else -8.5),('tension',te,-9.5 if B_ else -9)):
        s=s*db(base+want-ilufs(s[a:b])); s=limit(s,-9 if nm=='pulse' else -12); f=n_(.6); s[-f:]*=np.linspace(1,0,f)[:,None]; out[nm]=s
    pm=out['pulse'].mean(1); s1=x+pm[:,None]; s2=s1+out['tension']; print('  LUFS cue',round(base,1),'+pulse',round(ilufs(s1[a:b]),1),'+tension',round(ilufs(s2[a:b]),1),'peaks',*[round(tpk(q[a:b]),1) for q in (x,s1,s2)],'| KB',enc(pm,k+'_pulse','48k'),enc(out['tension'],k+'_tension','64k'),flush=True)
    g['bpm']=round(float(bpm),3); g['bar1']=round(float(t0+(bar if t0<0 else 0)),3); g['layers']={'pulse':k+'_pulse','tension':k+'_tension'}
if __name__=='__main__':
    J=json.load(open(D+'loops.json'))
    for k in sys.argv[1:] or ['map0','map1','map3','boss']: build(k,J)
    json.dump(J,open(D+'loops.json','w'),indent=1)

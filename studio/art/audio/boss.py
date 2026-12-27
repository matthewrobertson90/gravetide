"""Every main boss has his own instrument and a few notes in D minor: when he wakes, at half his life, and faint under his wind-up.
  python3 studio/art/audio/boss.py [crab witch ...]   -> assets/snd/bv_*.mp3 and the table VOX in audio.js; WAVs to /tmp/snd/out
Recorded instruments (VSCO 2 CE, VCSL: CC0), a chain, a creak and a drip from the game's own sprites, and one voice that is calculated: the Saint's choir (a throat, fourteen times over)."""
import json,subprocess,hashlib,sys
from inst import *
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'; O='/tmp/snd/out/'; os.makedirs(O,exist_ok=True)
JS=open(ROOT+'audio.js').read(); TAB=json.loads(re.search(r'/\*SND-TABLE\*/(.*?)/\*END\*/',JS,re.S)[1]); _s={}
def own(n,i=0): # a sound the game already has
    f,L=TAB['snd'][n]
    if f not in _s: r=subprocess.run(['ffmpeg','-v','error','-i',ROOT+f'assets/snd/{f}.mp3','-ac','2','-ar','44100','-f','f32le','-'],capture_output=True).stdout; _s[f]=np.frombuffer(r,np.float32).reshape(-1,2)
    a,d=L[i%len(L)]; x=_s[f]; t0=np.argmax(np.abs(x[:n_(.16),0]))/SR; return x[n_(t0+a):n_(t0+a+d)].copy()
D1,A1,Bb1,C2,Cs2,D2,Eb2,E2,F2,G2,A2,Bb2,C3,Cs3,D3,Eb3,E3,F3,G3,A3,Bb3,C4,Cs4,D4,Eb4,E4,F4,G4,A4,Bb4,C5,Cs5,D5,Eb5,E5,F5=26,33,34,36,37,38,39,40,41,43,45,46,48,49,50,51,52,53,55,57,58,60,61,62,63,64,65,67,69,70,72,73,74,75,76,77
E_='VCSL/Aerophones/'; K_='VCSL/Idiophones/'; Z_='VCSL/Chordophones/Zithers/'; S={}
def ins(k,pat):
    if k not in S: S[k]=I(pat)
    return S[k]
reed=lambda: ins('reed',E_+'Free Aerophones/Harmonica-Hohner-Super64/Sustains/Normal/*.wav')
cello=lambda: ins('cello',VS+'Cello Section/susvib/*_v3_*.wav'); csoft=lambda: ins('csoft',VS+'Cello Section/susvib/*_v1_*.wav'); bass=lambda: ins('bass',VS+'Solo Contrabass/SusNV/*_v3_*.wav'); bspic=lambda: ins('bspic',VS+'Solo Contrabass/Spic/*_v1_*.wav')
psal=lambda: ins('psal',Z_+'Psaltery*/LongBow/*.wav'); harp=lambda: ins('harp',Z_+'Harpsichord, Flemish/Sustains/Low/*.wav'); plu=lambda: ins('plu',Z_+'Psaltery*/Pluck/*.wav'); rec=lambda: ins('rec',E_+'Edge-blown Aerophones/Baroque Bass Recorder/Sustain/*.wav')
glass=lambda: ins('glass',K_+'Friction Idiophones/Wine Glasses/Sustains/Slow/*.wav'); vio=lambda: ins('vio',VS+'Solo Violin/Arco Vib/*_p.wav'); organ=lambda: ins('organ',E_+'Edge-blown Aerophones/Pipe Organ/Loud/*.wav'); ped=lambda: ins('ped',E_+'Edge-blown Aerophones/Pipe Organ/Loud Pedal/*.wav')
tbn=lambda: ins('tbn','VSCO-2-CE/Brass/Tenor Trombone/sus/*_v3_*.wav'); tuba=lambda: ins('tuba','VSCO-2-CE/Brass/Tuba/sus/*_v3_*.wav'); mute=lambda: ins('mute','VSCO-2-CE/Brass/F Horn/mute/*_v2_*.wav'); horn=lambda: ins('horn','VSCO-2-CE/Brass/F Horn/sus/*_v2_*.wav'); bsn=lambda: ins('bsn','VSCO-2-CE/Woodwinds/Bassoon/sus/*_v2_*.wav'); chm=lambda: ins('chm',K_+'Struck Idiophones/Hand Chimes/*.wav')
def nt(i,m,d,g=-20,a=.01,r=.12,**k): return nrm(i(m,d,a=a,r=r,**k),g)
def slide(x,pts): # varispeed over time: (time, semitones)
    n=len(x); t=np.arange(n)/SR; r=2**(np.interp(t,[p[0] for p in pts],[p[1] for p in pts])/12); q=np.cumsum(r)-r[0]; q=q[q<n-1]; return np.stack([np.interp(q,np.arange(n),x[:,c]) for c in (0,1)],1).astype('f4') if x.ndim==2 else np.interp(q,np.arange(n),x).astype('f4')
def seq(M,i,notes,g=0,p=0,w=.2,**k): # (time, note, length, dB)
    for q in notes: M(nt(i,q[1],q[2],**k),q[0],g+(q[3] if len(q)>3 else 0),p,w)
def choir(line,d,vow=0,wide=7): # line: (time, note). Each singer has a throat, a wobble and an entry of his own. vow 0 "oo", 1 "ah"
    n=n_(d); t=np.arange(n)/SR; out=np.zeros((n,2),'f4'); F0=((320,80,0),(800,90,-13),(2400,120,-32),(3300,160,-38)); F1=((620,90,0),(1050,100,-5),(2600,130,-22),(3400,170,-28)); F=[tuple(a+(b-a)*vow for a,b in zip(u,v)) for u,v in zip(F0,F1)]
    for v in range(14):
        o=(-12,-12,-5,0,0,0,7,0,-12,0,7,0,-12,-5)[v]; lag=ru(0,.16); m=np.interp(t-lag,*zip(*[(a,b) for q,(tt,nn) in enumerate(line) for a,b in ((tt-(.0 if q else 0),nn if q==0 else line[q-1][1]),(tt+.14,nn))]))+o+ru(-.12,.12)
        vb=.16*np.sin(2*np.pi*(ru(4.3,5.4)*t)+ru(0,6))*np.clip(t/1.2,0,1)+.05*np.interp(np.arange(n),np.linspace(0,n,int(d*6)+2),rng.standard_normal(int(d*6)+2)); f=440*2**((m+vb-69)/12); ph=2*np.pi*np.cumsum(f)/SR; fm=float(np.median(f)); y=np.zeros(n,'f4'); H=int(min(4200/fm,34))
        for h in range(1,H+1):
            q=fm*h; A_=sum(db(g)*1/(1+((q-c)/b)**2) for c,b,g in F)/h**.55; y+=(A_*np.sin(h*ph+ru(0,6))).astype('f4')
        y+=bp(rng.standard_normal(n).astype('f4'),500,2600,1)*np.abs(y).mean()*.10; e=np.clip((t-lag)/ru(.18,.4),0,1)**1.4*np.clip((d-.15-t)/ru(.5,.9),0,1); y=y*e.astype('f4'); p=ru(-.8,.8); out[:,0]+=y*np.cos((p+1)*np.pi/4); out[:,1]+=y*np.sin((p+1)*np.pi/4)
    return out/np.sqrt((out**2).mean())*.1
X={}
def vx(n,L=(-16.5,-15.5,-25)): return lambda f: X.setdefault(n,(f,L))
W,HF,WI=0,1,2 # wake, half, wind-up

def cast(m,d,g=0): # a great bell by its own modes, each a close pair that beats: hum, prime, the minor third every bell has, fifth, octave and up. The clapper is an anvil, slowed
    t=np.arange(n_(d))/SR; f=440*2**((m-69)/12); y=np.zeros((len(t),2),'f4')
    for r,v,q in ((.5,.75,9),(1,.9,5.5),(1.189,1,4.6),(1.498,.4,3.4),(2,1,3),(2.997,.5,1.9),(4.02,.33,1.2),(5.05,.0,1),(6.07,.16,.8),(8.2,.09,.5)):
        for c in (0,1): e=np.exp(-6.9*t/q); y[:,c]+=(v*e*(np.sin(2*np.pi*f*r*t+ru(0,6))+.55*np.sin(2*np.pi*(f*r+ru(.35,1.1))*t+ru(0,6)))).astype('f4')
    y=nrm(fade(y,.0015,.2),-20); k=nrm(sp(ld(B+K_+'Struck Idiophones/Anvil/Anvil_Hit1_v2_rr1_Mid.wav'),.36),-20); k=fade(lp(k[:n_(.5)],2600,1),.001,.4); y[:len(k)]+=k[:,None]*db(-9); return y*db(g)
@vx('brute')      # The Bellringer: his bell, an octave under the one on the hill
def _(k):
    M=Mix(6); g=nrm(ld(B+'VCSL/Idiophones/Struck Idiophones/Gong 1/gong_mf.wav'),-20); tol=lambda t,m,v=0: (M(cast(m,4.8),t,v),M(lp(sp(g,.6),500,1)[:n_(3)],t,v-14,.1,.4))
    if k==W: tol(0,D3); tol(1.5,A2,-1); tol(3.0,D3,-.5); return verb(M.x[:n_(5.2)],'flats',-13)
    if k==HF: tol(0,D3); tol(.6,Eb3,-1); tol(1.2,D3,.5); return verb(M.x[:n_(4)],'flats',-12)
    tol(0,D3); return verb(lp(fade(M.x[:n_(1.9)],0,1),1000,1),'far',-9)
@vx('saint',(-17.5,-16.5,-25))      # Saint Undertow: a choir with its mouth under water
def _(k):
    if k==W: x=choir([(0,D3),(1.25,F3),(2.2,E3),(3.1,D3)],4.7,.25)
    elif k==HF: x=choir([(0,A3),(.8,Bb3),(1.6,G3),(2.2,A3)],3.6,.9)
    else: x=choir([(0,D3),(.8,Eb3)],1.8,.05)
    n=len(x); t=np.arange(n)/SR; under=lp(x,620 if k!=HF else 1300,2); w=(.5+.5*np.sin(2*np.pi*.7*t+1))[:,None].astype('f4'); y=under*(1-.45*w)+x*.45*w*(1.6 if k==HF else 1); M=Mix(n/SR); M(y)
    for q in range(3 if k<2 else 1): M(own('a_drip',q),ru(.2,n/SR-1),-13,ru(-.6,.6))
    return verb(M.x,'hall',-3 if k<2 else -1)
@vx('dredge')     # The Dredger: chain over a drum, and low brass that only knows two notes
def _(k):
    M=Mix(5.4); an=nrm(ld(B+'VCSL/Idiophones/Struck Idiophones/Anvil/Anvil_Hit2_v2_rr1_Mid.wav'),-20)
    def br(t,m,d,v=0): M(sat(nt(tbn(),m,d,-16)*1.6,2.2)*.5,t,v,-.2,.3); M(nt(tuba(),m-12 if m-12>=29 else m,d,-18),t,v,.15,.2); M(nt(tbn(),m+7,d,-26,rr=1),t,v,.3,.2)
    def ch(t,i,v=0): M(sp(own('a_chain',i),.8),t,v-1)
    if k==W: ch(0,0); ch(.9,1,-2); br(.35,D2,1.3); br(1.75,Eb2,.5,-1); br(2.3,D2,2.0); ch(2.3,2,-1); M(sp(an,.42),.35,-9,0,.3); M(sp(an,.42),2.3,-7,0,.3); return verb(fade(M.x[:n_(4.6)],0,.7),'flats',-12)
    if k==HF: ch(0,1); br(.1,D2,.42); br(.56,D2,.42); br(1.02,Eb2,.42,.5); br(1.48,C2,1.7,.5); M(sp(an,.42),.1,-7); M(sp(an,.42),1.48,-6); ch(1.5,3); return verb(fade(M.x[:n_(3.5)],0,.7),'flats',-12)
    ch(0,2,2); br(.1,D2,1.1,-4); return verb(lp(fade(M.x[:n_(1.6)],0,.6),1500,1),'flats',-9)
@vx('witch')      # The Kilnwife: a hurdy-gurdy: two strings that never stop, a loose bridge that buzzes, a tune over it
def _(k):
    d=(4.8,3.6,1.7)[k]; M=Mix(d+.3); t=np.arange(n_(d))/SR; crank=(1+.16*np.sin(2*np.pi*(2.4 if k!=HF else 3.4)*t+1)).astype('f4')
    dr=nt(cello(),D3,d,-20,a=.12,r=.4)+nt(cello(),A3,d,-23,a=.12,r=.4)+nt(psal(),D4,d,-31,a=.12,r=.4); dr=sat(bell(dr,1900,7,1.2)*1.4,2.4)*.5*crank; M(dr,0,-2,-.1,.25)
    bz=hp(sat(nt(cello(),D3,d,-14,a=.02,r=.2)*3,6),900,2); step=.31 if k!=HF else .22; e=np.zeros(n_(d),'f4')
    for i in range(int(d/step)): 
        if i%4 in (0,2,3): a=n_(i*step); q=n_(.12); z=np.exp(-np.arange(q)/SR*26); e[a:a+q]=np.maximum(e[a:a+q],z[:len(e[a:a+q])]*(1 if i%4==0 else .6))
    M(bz*lp(e,120,1),0,-10,.1,.2)
    tune=[(.35,A4,.5),(.86,F4,.32),(1.19,G4,.32),(1.52,E4,.62),(2.15,F4,.3),(2.46,D4,.3),(2.78,Cs4,.62),(3.4,D4,1.2)] if k==W else [(0.1,A4,.21),(.32,Bb4,.21),(.54,A4,.21),(.76,F4,.21),(.98,E4,.42),(1.42,F4,.21),(1.64,E4,.21),(1.86,Cs4,.42),(2.3,D4,1.1)] if k==HF else [(.15,F4,.45),(.62,E4,.9)]
    for tt,m,l in tune: q=nt(psal(),m,l+.09,-20,a=.02,r=.07); c=nt(cello(),m,l+.09,-24,a=.02,r=.07); M(sat(bell(q+c,2300,5,1)*1.3,2)*.6,tt,0,.12,.2)
    x=M.x if k<2 else lp(M.x,1500,1); return verb(fade(x[:n_(d)],.03,.45),'room',-10)+0 if k<2 else verb(fade(x[:n_(d)],.03,.5),'flats',-9)
@vx('crab')       # Old Barnabas: a squeezebox left in the wreck, two reeds a hair apart, half a shanty
def _(k):
    M=Mix(5.6)
    def sq(t,m,d,v=0):
        for c,p in ((0,-.25),(.16,.25)): M(nt(reed(),m+c,d,-20,a=.03,r=.06),t,v,p)
        M(nt(reed(),m-12,d,-25,a=.04,r=.06),t,v)
    ba=lambda t,m,d,v=-5: (M(nt(reed(),m,d,-19,a=.05,r=.08),t,v,-.1,.3),M(nt(reed(),m+7,d,-23,a=.05,r=.08),t,v,.1,.3))
    if k==W:
        ba(0,D3,1.5); ba(1.62,C3,.75); ba(2.4,D3,1.9)
        for q in ((.0,A3,.26),(.28,D4,.42),(.72,D4,.22),(.96,E4,.22),(1.2,F4,.38),(1.62,E4,.38),(2.02,C4,.34),(2.4,D4,1.7)): sq(*q)
        M(own('a_creak',0),2.6,-4); x=slide(M.x[:n_(4.7)],[(0,0),(3.1,0),(4.4,-1.1)]); return verb(fade(x,.02,.5),'flats',-13)
    if k==HF:
        ba(0,D3,.7,-3); ba(.78,Bb2,.7,-3); ba(1.56,A2,1.6,-3)
        for q in ((0,D4,.18),(.2,F4,.18),(.4,A4,.34),(.78,Bb4,.36),(1.17,G4,.36),(1.56,A4,1.5)): sq(*q)
        x=slide(M.x[:n_(3.6)],[(0,0),(1.9,0),(3.2,-1.6)]); return verb(fade(x,.02,.5),'flats',-13)
    M(own('a_creak',2),0,-1); ba(.1,D3,1.1); sq(.1,D4,1.1,-6); return verb(lp(fade(slide(M.x[:n_(1.5)],[(0,0),(.5,0),(1.3,-1)]),.05,.5),1400,1),'flats',-9)
@vx('moth',(-18,-17,-26))       # Mother Mildew: a lullaby on a sick-room musical box, somebody breathing along
def _(k):
    M=Mix(6.2); pl=lambda t,m,v=0: (M(dec(nt(chm(),m+12+ru(-.12,.12),1.9,-20,a=.001,r=.8),1.6),t+ru(0,.03),v,ru(-.3,.3),.2),M(nt(plu(),m+ru(-.1,.1),1.4,-23,a=.001,r=.6),t+.01,v))
    if k==W: L=((0,A4),(.42,F4),(.84,D4),(1.3,A4),(1.74,F4),(2.2,Cs4),(2.72,D4),(3.3,A3)); d=4.9; w=(D3,A2)
    elif k==HF: L=((0,A4),(.3,F4),(.6,D4),(.9,Bb4),(1.2,F4),(1.5,D4),(1.8,A4),(2.14,Eb4),(2.5,D4)); d=3.9; w=(D3,Eb3)
    else: L=((.1,A4),(.58,F4)); d=1.8; w=(D3,)
    for i,(t,m) in enumerate(L): pl(t,m,-i*.35 if k==W else 0)
    for i,m in enumerate(w): q=d/len(w); s=nt(rec(),m+12 if m<50 else m,q+.25,-26,a=.35,r=.4); M(s,i*q,0,.2,.3)
    b=bp(rng.standard_normal(n_(d)).astype('f4'),300,1500,1); t=np.arange(len(b))/SR; M(nrm(b*(np.sin(np.pi*t*(.62 if k==W else .9))**2).astype('f4'),-36),0,0,-.2,.4)
    x=M.x[:n_(d)]; return verb(fade(x if k<2 else lp(x,1500,1),.01,.7),'hall',-9 if k<2 else -4)
@vx('worm')       # Vael: the king's horn, blown from inside the throat
def _(k):
    d=(4.8,3.7,1.8)[k]; M=Mix(d+.3); dg=ld(B+E_+'Lip Aerophones/Didgeridoo/Didgeridoo1_Sus8_Main.wav'); dg=sp(dg[n_(.5):],73.42/71.4)[:n_(d)]; M(nrm(fade(dg,.25,.6),-20),0,-5 if k<2 else 1,0,.3)
    f=[(.25,D3,.2),(.48,D3,.2),(.71,D3,.42),(1.16,A3,.72),(1.92,F3,.4),(2.34,D3,2.0)] if k==W else [(.1,D3,.17),(.29,D3,.17),(.48,A3,.4),(.92,Bb3,.7),(1.66,A3,1.8)] if k==HF else [(.3,D3,1.3)]
    y=Mix(d+.3)
    for t,m,l in f: y(nt(mute(),m,l+.06,-20,a=.015,r=.07),t,0,0,.1); y(nt(horn(),m,l+.06,-24,a=.015,r=.07),t)
    x=slide(y.x,[(0,0),(d-2.0,0),(d-.3,-5 if k<2 else -2)]); g=bell(bell(x,480,4,1.5),1150,5,2.5); M(sat(g[:n_(d)]*1.3,1.8)*.7,0,0); x=M.x[:n_(d)]; return verb(fade(x if k<2 else lp(x,900,1),.02,.7),'hall' if k<2 else 'flats',-11)
@vx('isolde',(-18,-17,-26))     # Isolde: a wet finger on a glass, and somebody a long way off playing the same tune
def _(k):
    d=(5.2,4.0,1.9)[k]; M=Mix(d+.3); gl=[(0,A4,1.5),(1.2,D5,1.3),(2.2,F5,1.2),(3.1,E5,2.1)] if k==W else [(0,D5,1.0),(.8,F5,1.0),(1.6,Eb5,.9),(2.3,D5,1.7)] if k==HF else [(0,A4,1.8)]
    for i,(t,m,l) in enumerate(gl): M(nrm(glass()(m,l,a=.28,r=.45,from_=1.5),-20),t,0,-.3+.2*i,.3)
    v=Mix(d+.3)
    if k==W: seq(v,vio(),[(1.25,A4,1.1),(2.3,D5,.9),(3.15,Cs5 if 0 else E5,1.9)],a=.2,r=.35)
    if k==HF: seq(v,vio(),[(.05,A4,.9),(.85,D5,.9),(1.65,C5,.8),(2.35,A4,1.6)],a=.12,r=.35)
    M(verb(lp(v.x,2600,1),'far',-3,-9)[:len(M.x)],0,-3 if k==W else 0,.3); M(nrm(fade(bp(rng.standard_normal(n_(d)).astype('f4'),500,1300,1),.8,.9),-40),0,0,0,.5); return verb(fade(M.x[:n_(d)],.02,.8),'far' if k==WI else 'flats',-9)
@vx('furnace')    # The Furnace Below: a church organ with a fire in its pipes
def _(k):
    d=(4.6,3.5,1.7)[k]; M=Mix(d+.3)
    def cho(t,p,N,l,v=0):
        M(nt(ped(),p,l,-16,a=.05,r=.15,from_=.25),t,v,0,.2)
        for i,m in enumerate(N): M(nt(organ(),m,l,-21,a=.03,r=.13,from_=.15),t,v,-.4+.3*i,.3)
    if k==W: cho(0,D2,(D3,A3,D4),1.35); cho(1.3,Bb1,(D3,F3,Bb3),.75); cho(2.0,A1,(E3,A3,Cs4),.75); cho(2.7,D2,(D3,A3,F4),1.8)
    elif k==HF: cho(0,D2,(F3,A3,D4),.5); cho(.55,Eb2,(G3,Bb3,Eb4),.5); cho(1.1,D2,(F3,A3,D4,F4),2.3,1)
    else: cho(.05,D2,(D3,A3),1.5)
    x=M.x[:n_(d)]; t=np.arange(len(x))/SR; fl=(1+.22*np.interp(t,np.linspace(0,d,int(d*11)),rng.standard_normal(int(d*11)))).astype('f4')[:,None]; h=sat(lp(x,2600,1)*2.2*fl,2.6)*.35; F_=Mix(d+.3)
    for i in range(3): F_(own('burn',i),i*d/3,0,ru(-.4,.4))
    y=x*.75+h; y+=nrm(F_.x[:len(y)],-31 if k<2 else -27); return verb(fade(y if k<2 else lp(y,800,1),.01,.6),'hall',-13)
@vx('tide',(-15,-14.5,-24))       # The Gravetide: everybody at the bottom of the scale, and it comes up
def _(k):
    d=(5.0,4.0,2.0)[k]; M=Mix(d+.4); lin=[(0,D2,1.7),(1.5,A2,1.1),(2.5,Bb2,.8),(3.2,A2,1.7)] if k==W else [(0,D2,.9),(.8,Eb2,.9),(1.6,A2,2.3)] if k==HF else [(0,D2,1.9)]
    for i,(t,m,l) in enumerate(lin): v=-3+i*1.1; M(nt(bass(),m,l+.1,-18,a=.12,r=.25),t,v,-.2,.3); M(nt(cello(),m,l+.1,-20,a=.12,r=.25),t,v,.25,.3); M(nt(tuba(),m,l+.1,-20,a=.1,r=.25),t,v-1,.1,.2); M(nt(tbn(),m+12,l+.1,-23,a=.1,r=.25),t,v-2,-.3,.2)
    M(nt(bass(),D1,d,-18,a=.4,r=.5),0,-2)
    if k<2: M(lp(choir([(t,m+24) for t,m,_ in lin],d,.7),2600,1),0,-6)
    gr=ld(B+'VSCO-2-CE/VSCO 1 Percussion/varMetal/Gong/gong_roll_medium_f.wav'); gr=nrm(sp(gr,.7)[:n_(d)],-20); M(env(gr,[(0,-30),(d*.7,-6),(d,-20)]),0,-4,0,.4); x=M.x[:n_(d)]; return verb(fade(x if k<2 else lp(x,700,1),.05,.8),'deep',-13)
@vx('harbour')    # The Harbourmaster: the harbour horn, and the bell on his desk
def _(k):
    d=(4.9,3.8,1.8)[k]; M=Mix(d+.3)
    def ho(t,m,l,v=0): x=nt(tuba(),m,l,-19,a=.06,r=.1)+nt(tbn(),m,l,-20,a=.06,r=.1)+nt(bsn(),m+12,l,-24,a=.05,r=.1); x=slide(x,[(0,-.7),(.12,0),(l-.12,0),(l,-.8)]); M(sat(bell(x,300,5,1)*1.5,2.4)*.55,t,v,0,.3)
    dg=lambda t,v=0: M(nt(chm(),D5+12,1.6,-26,a=.001,r=1),t,v,.4,.2)
    if k==W: ho(0,D2,1.5); ho(1.7,D2,.5,-.5); ho(2.3,A1,2.0); dg(.0+1.62); dg(2.25,-2); dg(4.0,-3)
    elif k==HF: dg(0); dg(.25); dg(.5); ho(.6,D2,.45); ho(1.15,D2,.45); ho(1.7,Bb1,1.7,1)
    else: ho(0,D2,1.4)
    x=M.x[:n_(d)]; return verb(fade(x if k<2 else lp(x,1000,1),.01,.6),'far',-10,tail=2)
@vx('council')    # The Town Council: a harpsichord that thinks well of itself, and the gavel
def _(k):
    d=(4.8,3.6,1.6)[k]; M=Mix(d+.3); wd=nrm(sp(hit(ld(B+'VCSL/Idiophones/Struck Idiophones/Woodblock/wood_click_ff.wav'),0,.4),.42),-15)
    h=lambda t,m,l,v=0: M(nt(harp(),m,l,-20,a=.001,r=.15),t+ru(0,.008),v,ru(-.2,.2),.2)
    def c(t,N,l,v=0):
        for i,m in enumerate(N): h(t+i*.022,m,l,v-1.5*(i>0))
    if k==W:
        M(wd,0); M(wd,.34,-2); c(.75,(D2+12,A3,D4,F4),.62); h(1.38,E4,.16); h(1.55,F4,.42); h(1.98,E4,.16); h(2.15,D4,.42); c(2.58,(A2,E3,Cs4,E4),.62); h(3.2,D4,.14); h(3.35,Cs4,.14); c(3.5,(D2,D3,A3,D4),1.3); M(wd,4.0,-1)
    elif k==HF: M(wd,0); M(wd,.2); M(wd,.4); c(.62,(D3,A3,D4,F4),.3); c(.95,(Eb3,Bb3,Eb4,G4),.3); c(1.28,(Cs3,A3,E4,G4),.55); c(1.9,(D2,D3,A3,D4,F4),1.6); M(wd,1.9)
    else: M(wd,.05,2); c(.4,(D3,Eb3,A3),1.1)
    x=M.x[:n_(d)]; return verb(fade(x if k<2 else lp(x,1700,1),.001,.5),'hall',-12 if k<2 else -6)
@vx('wheel')      # The Mill Wheel: wood on wood, always the same six blows, a rope that groans
def _(k):
    d=(4.6,3.6,1.7)[k]; M=Mix(d+.3); st_=(.29,.2,.36)[k]; lo_=nrm(ld(B+'VCSL/Idiophones/Struck Idiophones/Slit Drum/LogDrumLo_MedM_v3_rr1_Sum.wav'),-18); hi_=nrm(ld(B+'VCSL/Idiophones/Struck Idiophones/Slit Drum/LogDrumHi_MedM_v2_rr1_Sum.wav'),-20); pat=(1,0,2,1,0,2,2,0) if k<2 else (1,0,2,1,0)
    ra=ld(B+'VCSL/Idiophones/Struck Idiophones/Ratchet/Ratchet1_Slow_rr1_Mid.wav'); M(nrm(sp(ra,.45)[:n_(d)],-30),0,0,.3,.2)
    for i in range(int((d-.7)/st_)):
        p=pat[i%len(pat)]; t=i*st_
        if p==1: M(sp(lo_,.7),t,0,-.2,.2); M(nt(bspic(),D2 if i%16<8 else (C2 if k==W else Eb2),.7,-17,a=.002,r=.3),t,0,0,.2)
        if p==2: M(sp(hi_,.7),t,-3,.25,.2); M(nt(bspic(),A2 if (i//4)%2 else F2,.45,-22,a=.002,r=.2),t)
    s=nt(cello(),D2 if k!=HF else Eb2,d*.8,-24,a=.5,r=.6); M(slide(s,[(0,0),(d*.4,.6),(d*.8,-.4)]),d*.15,0,.1,.3); M(own('a_creak',1),d*.3,-3)
    x=M.x[:n_(d)]; return verb(fade(x if k<2 else lp(x,1300,1),.001,.6),'flats',-11)

def tick(): t=np.arange(n_(.0012))/SR; y=(.6*np.sin(2*np.pi*4000*t)*np.hanning(len(t))).astype('f4'); return np.stack([y,y],1)
if __name__=='__main__':
    m=re.search(r'/\*VOX\*/(.*?)/\*VOX-END\*/',JS,re.S); T=json.loads(m[1]) if m else {}; tot=0
    for n,(f,L) in X.items():
        if sys.argv[1:] and n not in sys.argv[1:]: continue
        P=[np.zeros((n_(.05),2),'f4'),tick(),np.zeros((n_(.15),2),'f4')]; at=sum(map(len,P)); R=[]
        for k,nm in enumerate(('wake','half','wind')):
            seed(sum(map(ord,n))*7+k); y=done(narrow(f(k)),L[k],mono=False,mx=(4.9,3.9,2.0)[k],c=-2,D=4.5); sf.write(f'{O}bv_{n}_{nm}.wav',y,SR); R.append([round(at/SR-.05,4),round(len(y)/SR,3)]); P+=[y,np.zeros((n_(.07),2),'f4')]; at+=len(y)+n_(.07)
            m=y.mean(1); Q=np.abs(np.fft.rfft(m))**2; mono=mlufs(np.stack([m,m],1))-mlufs(y); q=np.fft.rfftfreq(len(m),1/SR); print(f'{n:8}{nm:5}{len(y)/SR:5.2f}s L{mlufs(y):6.1f} on a phone{mlufs(hp(y,250,4)):6.1f} peak{tpk(y):5.1f} centre{(Q*q).sum()/Q.sum():6.0f} end{20*np.log10(np.abs(m[-n_(.01):]).max()/np.abs(m).max()+1e-9):5.0f} in mono{mono:5.1f}',flush=True)
        p=O+'bv.wav'; sf.write(p,np.concatenate(P),SR,subtype='FLOAT'); fn=ROOT+f'assets/snd/bv_{n}.mp3'; subprocess.run(['ffmpeg','-y','-v','error','-i',p,'-map_metadata','-1','-c:a','libmp3lame','-b:a','80k',fn],check=True); T[n]=[hashlib.md5(open(fn,'rb').read()).hexdigest()[:6],R]
    print(sum(os.path.getsize(f) for f in glob.glob(ROOT+'assets/snd/bv_*.mp3'))//1024,'KB')
    s=open(ROOT+'audio.js').read(); j='/*VOX*/'+json.dumps(T,separators=(',',':'))+'/*VOX-END*/'
    if '/*VOX*/' in s: open(ROOT+'audio.js','w').write(re.sub(r'/\*VOX\*/.*?/\*VOX-END\*/',lambda m:j,s,flags=re.S))
    else: print('no place for the table in audio.js'); print(j)

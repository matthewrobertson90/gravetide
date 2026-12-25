"""python3 studio/art/audio/down.py : the sound of the way down, made only from what the game already has (all CC0 recordings, and the owner's own score).
amb_b8: the flooded hall (b6) and the harpoon ground (b7) heard from below: slower, darker, a bell far overhead. Everything is filtered round the circle, so the loop has no seam.
mus/map8: the title theme at three quarters speed, same key, with its own octave below and the water over it."""
import subprocess,numpy as np,os,json,re
G=os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))+'/'; SR=32000; LEAD=1.1512
def rd(f,sr=SR,af=''): r=subprocess.run(['ffmpeg','-v','error','-i',G+f,*(['-af',af] if af else []),'-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout; return np.frombuffer(r,np.float32).reshape(-1,2).astype(np.float64)
def wr(f,x,sr,br): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(sr),'-i','-','-c:a','libmp3lame','-b:a',br,G+f],input=np.clip(x,-1,1).astype(np.float32).tobytes(),check=True)
rms=lambda x:np.sqrt((x**2).mean()); rng=np.random.default_rng(8)
def circ(x,sr,lo,hi,ir=None):
    X=np.fft.rfft(x,axis=0); f=np.fft.rfftfreq(len(x),1/sr); H=1/(1+(f/hi)**4)*(1-1/(1+(f/lo)**4)); X*=H[:,None]
    if ir is not None: k=np.zeros((len(x),2)); k[:len(ir)]=ir; X*=np.fft.rfft(k,axis=0)
    return np.fft.irfft(X,len(x),axis=0)
def hall(sr,sec,damp): n=int(sr*sec); t=np.arange(n)/sr; h=rng.normal(size=(n,2))*np.exp(-t*6.9/sec)[:,None]; H=np.fft.rfft(h,axis=0); f=np.fft.rfftfreq(n,1/sr); h=np.fft.irfft(H/(1+(f/damp)**2)[:,None],n,axis=0); h/=np.sqrt((h**2).sum(0)); h[0]+=1.1; return h
# ambience: 48 s round, slowed to 64 s
N=64*SR
def body(f): x=rd(f)[int(LEAD*SR):int((LEAD+48)*SR)]; i=np.arange(N)*len(x)/N; a=i.astype(int)%len(x); b=(a+1)%len(x); w=(i-np.floor(i))[:,None]; return x[a]*(1-w)+x[b]*w
a=circ(body('assets/snd/amb_b6.mp3'),SR,30,1500,hall(SR,3.2,1400)); b=circ(body('assets/snd/amb_b7.mp3'),SR,30,700,hall(SR,3.2,900)); mix=a/rms(a)*.07+b/rms(b)*.045
s=open(G+'audio.js',encoding='utf8').read(); T=json.loads(re.search(r'"a_bell":(\["\w+",\[.*?\]\]\])',s).group(1)); st,du=T[1][0]; bell=rd(f'assets/snd/{T[0]}.mp3')[int(st*SR):int((st+du)*SR)]; j=np.arange(int(len(bell)/.62))*.62; bell=bell[np.minimum(j.astype(int),len(bell)-1)]
B=np.zeros((N,2))
for at,g in ((9,.8),(12.4,.45),(41,.6)): k=(np.arange(len(bell))+int(at*SR))%N; B[k]+=bell*g
B=circ(B,SR,60,620,hall(SR,5,700)); mix+=B/np.abs(B).max()*.13
n=int(LEAD*SR); out=np.concatenate([mix[-n:],mix,mix[:n]]); out*=10**(-31.5/20)/rms(out); wr('assets/snd/amb_b8.mp3',out,SR,'64k')
# music
sr=44100; q=.76; J=json.load(open(G+'assets/mus/loops.json')); x=rd('assets/mus/title.mp3',sr,f'atempo={q}'); low=rd('assets/mus/title.mp3',sr,f'asetrate={sr//2},aresample={sr},atempo={q*2 if q*2<=2 else 2}'); m=min(len(x),len(low)); y=x[:m]*.8+low[:m]*.42; h=hall(sr,4.2,2200); L=1<<int(np.ceil(np.log2(m+len(h)))); Y=np.fft.rfft(y,L,axis=0)*np.fft.rfft(h,L,axis=0); f=np.fft.rfftfreq(L,1/sr); Y*=(1/(1+(f/2300)**4))[:,None]; y=np.fft.irfft(Y,L,axis=0)[:m]
r0=rms(rd('assets/mus/map0.mp3',sr)); y*=r0*.92/rms(y); y=np.tanh(y*1.1)/1.1; wr('assets/mus/map8.mp3',y,sr,'128k'); J['map8']={'in':round(J['title']['in']/q,3),'out':round(J['title']['out']/q,3),'xf':2.4,'gain':1}; J['map8']['out']=min(J['map8']['out'],round(m/sr-3,3)); json.dump(J,open(G+'assets/mus/loops.json','w'),indent=1)
import hashlib; v=hashlib.md5(open(G+'assets/snd/amb_b8.mp3','rb').read()).hexdigest()[:6]
s=re.sub(r',"amb_b8":"\w+"','',s); s=re.sub(r'("amb_b7":"\w+")',r'\1,"amb_b8":"%s"'%v,s,1); s=s.replace(',"b8":[1.1512,64]','').replace('"b7":[1.1512,48]}','"b7":[1.1512,48],"b8":[1.1512,64]}'); open(G+'audio.js','w',encoding='utf8').write(s); print('ok',v,J['map8'],m/sr)

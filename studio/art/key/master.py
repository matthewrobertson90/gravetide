import librosa,numpy as np,pyloudnorm as pl,json,subprocess,soundfile as sf,os
from scipy.signal import resample_poly,butter,sosfiltfilt
S='/mnt/user-data/uploads/Claude Downloads/Gravetide - '; O='/tmp/ui/assets/mus/'; os.makedirs(O,exist_ok=True); sr=44100; loops={}
def load(n): y,_=librosa.load(S+n+'.mp3',sr=sr,mono=False); return y
def out(y,name,lufs):
    y=sosfiltfilt(butter(2,28,'hp',fs=sr,output='sos'),y); y*=10**((lufs-pl.Meter(sr).integrated_loudness(y.T))/20); pk=np.abs(resample_poly(y,4,1,axis=1)).max(); 
    if pk>.84: # soft knee limiter on slow envelope
        e=np.abs(y).max(0); from scipy.ndimage import maximum_filter1d,uniform_filter1d; g=np.minimum(1,.80/np.maximum(maximum_filter1d(e,882),1e-6)); y=y*uniform_filter1d(g,882)
    sf.write(f'/tmp/mus/{name}.wav',y.T.astype(np.float32),sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'/tmp/mus/{name}.wav','-c:a','libmp3lame','-q:a','4',O+name+'.mp3'],check=True); print(name,round(y.shape[1]/sr,1),'s',os.path.getsize(O+name+'.mp3')//1024,'KB','peak',round(float(np.abs(y).max()),2))
def loop(y,lo,hi):
    q=librosa.resample(y.mean(0),orig_sr=sr,target_sr=22050); h=512; M=librosa.power_to_db(librosa.feature.melspectrogram(y=q,sr=22050,n_mels=40,hop_length=h)); C=librosa.feature.chroma_cqt(y=q,sr=22050,hop_length=h); n=min(M.shape[1],C.shape[1]); on=librosa.onset.onset_strength(y=q,sr=22050,hop_length=h)[:n]; F=np.vstack([M[:,:n]/14,C[:,:n]*2.2,on[None]/2]); fps=22050/h; w=int(3.0*fps)
    A=np.stack([F[:,i:i+w:3].ravel() for i in range(0,n-w)]); T=n/fps; a=np.arange(int(lo*fps),int((lo+(hi-lo)*.16)*fps),2); b=np.arange(int((lo+(hi-lo)*.72)*fps),int((hi-3.2)*fps),1); D=((A[a]**2).sum(1)[:,None]+(A[b]**2).sum(1)[None]-2*A[a]@A[b].T); i,j=np.unravel_index(D.argmin(),D.shape); return a[i]/fps,b[j]/fps,float(D[i,j]/np.median(D))
for n,name,l,lo,hi in (('Title','title',-18,3,150),('Harbour','town',-18.5,2,104),('Shore cold','map0',-17.5,4,131),('Shore ember','map1',-17.5,14,150),('Shore strange','map3',-17.5,3,150),('Boss','boss',-15.5,4,137)):
    y=load(n)
    if name=='map3': y=np.stack([np.interp(np.arange(0,c.size-1,2**(2/12)),np.arange(c.size),c) for c in y]); hi/=2**(2/12)
    i,o,q=loop(y,lo,hi); print(name,'loop',round(i,2),round(o,2),'match',round(q,2)); y=y[:,:int((o+3.0)*sr)]; f=int(.6*sr); y[:,-f:]*=np.linspace(1,0,f); out(y,name,l); loops[name]={'in':round(i,3),'out':round(o,3),'xf':1.6,'gain':1}
def sting(n,a,b,name,fi=.03,fo=2.5,l=-17):
    y=load(n)[:,int(a*sr):int(b*sr)]; k=int(fi*sr); y[:,:k]*=np.linspace(0,1,k); k=int(fo*sr); y[:,-k:]*=np.cos(np.linspace(0,np.pi/2,k))**2; out(y,name,l)
sting('Harbour',105.2,113.8,'win'); sting('Shore cold',137.0,146.5,'lose')
loops['map2']={'src':'map1'}; loops['map4']={'src':'map0'}; loops['map5']={'src':'map3'}; json.dump(loops,open(O+'loops.json','w'),indent=1); print(json.dumps(loops))

"""Drops a cue of the theme into the game. All files of one cue must be bounced from the same song, same start, same length.
  python3 studio/art/key/theme.py map0 --bpm 76 --beats 4 --base base.wav [--pulse pulse.wav --tension tension.wav] [--lufs -17.5]
Finds a loop that is a whole number of bars on the beat, cuts all three alike, sets one loudness for the three together, writes assets/mus and loops.json.
Without --pulse and --tension run layers.py on the cue afterwards: it plays both from recorded instruments on the same beat."""
import argparse,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from layers import *
LUFS=dict(title=-18,town=-18.5,boss=-15.5)
def rf(p): r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar','44100','-f','f32le','-'],capture_output=True,check=True).stdout; return np.frombuffer(r,np.float32).reshape(-1,2).copy()
def loop(x,bpm,beats):
    b,e,t0,_=grid(x,bpm,beats); bar=e*beats*2; y=librosa.resample(x.mean(1),orig_sr=SR,target_sr=22050); L=len(y)/22050; M=librosa.power_to_db(librosa.feature.melspectrogram(y=y,sr=22050,n_mels=40,hop_length=512)); C=librosa.feature.chroma_cqt(y=y,sr=22050,hop_length=512); n=min(M.shape[1],C.shape[1]); F=np.vstack([M[:,:n]/14,C[:,:n]*2.2]); f=22050/512; w=int(4*f); R=[]
    for i in range(1,int(L*.4/bar)):
        a=t0+i*bar
        if a<2: continue
        for m in range(max(8,int(L*.5/bar)),int((L-3-a)/bar)+1): c=a+m*bar; p,q=int((a-1.6)*f),int((c-1.6)*f); R.append((float(((F[:,p:p+w]-F[:,q:q+w])**2).mean())*(1-.0015*m*bar),a,c,m))
    s,a,c,m=min(R); print('tempo',round(b,3),'loop',round(a,2),'to',round(c,2),m,'bars'); return b,a,c
if __name__=='__main__':
    A=argparse.ArgumentParser(); A.add_argument('cue'); A.add_argument('--bpm',type=float,required=True); A.add_argument('--beats',type=int,default=4); A.add_argument('--base',required=True); A.add_argument('--pulse'); A.add_argument('--tension'); A.add_argument('--lufs',type=float); q=A.parse_args(); k=q.cue
    X={'base':rf(q.base)}; X.update({n:rf(getattr(q,n)) for n in ('pulse','tension') if getattr(q,n)}); n=min(map(len,X.values())); assert max(map(len,X.values()))-n<SR//10,'the files differ in length: bounce them from the same song'; X={a:hp(b[:n],28) for a,b in X.items()}; al=sum(X.values()); bpm,a,c=loop(al,q.bpm,q.beats); end=min(n,n_(c+3)); g=db((q.lufs or LUFS.get(k,-17.5))-ilufs(X['base'][n_(a):n_(c)])); g=min(g,.8/np.abs(al[:end]).max()); J=json.load(open(D+'loops.json')); J[k]={'in':round(a,3),'out':round(c,3),'xf':1.6,'gain':1,'bpm':round(float(bpm),3),'beats':q.beats}
    for m,x in X.items():
        x=(x[:end]*g).astype('f4'); f=n_(.6); x[-f:]*=np.linspace(1,0,f)[:,None]; name=k if m=='base' else f'{k}_{m}'; print(name,round(ilufs(x[n_(a):n_(c)]),1),'LUFS',enc(x,name,'160k' if m=='base' else '96k'),'KB')
        if m!='base': J[k].setdefault('layers',{})[m]=name
    json.dump(J,open(D+'loops.json','w'),indent=1); print('together',round(ilufs((al*g)[n_(a):n_(c)]),1),'LUFS, peak',round(tpk((al*g)[:end]),1))

"""Dot's voice, offline, from the words in voice.js.  Kokoro-82M (Apache 2.0) through kokoro-onnx (MIT); no service, no key.

  python3 studio/art/audio/dot.py --voice B            every line in voice B into assets/voice/dot (this is the one command that changes her voice)
  python3 studio/art/audio/dot.py --hear DIR           the same three lines in every candidate: DIR/dot_A.mp3 ...
  python3 studio/art/audio/dot.py --voice B --only low,rush

Once:  pip install kokoro-onnx soundfile soxr scipy pyloudnorm ;  and into the folder MODEL (default /tmp/dot, or DOT_MODEL):
  https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx  and  voices-v1.0.bin
Dry readings are kept in MODEL/dry, so only changed words are spoken again. Another voice altogether (an actor, say): put ID.wav files in a folder and add --dry FOLDER; the room and the level are the same."""
import argparse,hashlib,json,os,re,subprocess,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
G=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'; M=os.environ.get('DOT_MODEL','/tmp/dot')+'/'
# readings: Kokoro voices and their shares, pace, semitones down (voice and throat together), tremor (part of a hundred), breath (dB under the voice)
V=dict(A=dict(mix={'bf_emma':1},pace=.86,semi=-1.2,trem=.35,breath=-33),
       B=dict(mix={'bf_emma':.55,'bf_lily':.45},pace=.84,semi=-1.0,trem=.45,breath=-31),
       C=dict(mix={'bf_isabella':1},pace=.82,semi=-2.4,trem=.5,breath=-31),
       D=dict(mix={'bf_alice':.5,'bf_isabella':.5},pace=.84,semi=-2.6,trem=.55,breath=-30))
HEAR=['low','saved','down']
def lines(): r=subprocess.run(['node','-e',"console.log(JSON.stringify(require(process.argv[1]).DOT_LINES))",G+'voice.js'],capture_output=True,text=True,check=True); return {k:v['t'] for k,v in json.loads(r.stdout).items()}
K=[None]
def dry(v,t):
    q=V[v]; p=M+'dry/'+hashlib.md5(json.dumps([q['mix'],q['pace'],t],sort_keys=True).encode()).hexdigest()[:12]+'.wav'
    if not os.path.exists(p):
        if not K[0]: from kokoro_onnx import Kokoro; K[0]=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin')
        s=sum(K[0].get_voice_style(n)*w for n,w in q['mix'].items()).astype('f4'); parts=re.findall(r'[^.]+\.',t); out=[]
        for s_ in parts: x,sr=K[0].create(s_.strip(),voice=s,speed=q['pace'],lang='en-gb'); out+=[x.astype('f4'),np.zeros(int(.20*sr),'f4')] # a sentence at a time: she takes a breath between them
        os.makedirs(M+'dry',exist_ok=True); sf.write(p,np.concatenate(out),sr)
    x,sr=sf.read(p,dtype='float32'); return soxr.resample(x,sr,SR).astype('f4')
def wander(n,r,hz): k=max(4,int(n/SR*hz)+3); return np.interp(np.arange(n),np.linspace(0,n,k),r.standard_normal(k))
def older(x,q,sd): # a little lower, a little slower to settle: tremor in pitch and level, more air, less glass
    r=np.random.default_rng(sd); y=sp(x,st(q['semi'])); n=len(y); t=np.arange(n)/SR; w=q['trem']/100
    d=w*(np.sin(2*np.pi*4.6*t+wander(n,r,1.5))*(.6+.4*wander(n,r,1))/(2*np.pi*4.6)+.6*wander(n,r,7)/40); y=np.interp(t+d,t,y).astype('f4')
    y*=(1+.05*np.sin(2*np.pi*4.6*t+1)+.03*wander(n,r,9)).astype('f4'); e=np.sqrt(np.maximum(0,lp(y*y,18,1))); y=y+bp(r.standard_normal(n).astype('f4'),1800,7000,1)*e*db(q['breath']+6)
    y=hp(y,95); y=bell(y,230,1.5,.8); y=bell(y,3100,-2,.9); return lp(y,8200,1)
_w=[None]
def wind(n,sd): # the harbour behind her, from the game's own ambience
    if _w[0] is None: r=subprocess.run(['ffmpeg','-v','error','-i',G+'assets/snd/amb_harbour.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; _w[0]=bp(np.frombuffer(r,np.float32),160,2600,1)
    a=int(np.random.default_rng(sd).uniform(3,50)*SR); y=_w[0][a:a+n]; return y/np.sqrt((y**2).mean()+1e-12)
def finish(x,sd):
    a=np.abs(x); th=a.max()*.02; k=np.nonzero(a>th)[0]; x=x[max(0,k[0]-n_(.03)):k[-1]+n_(.08)]; x=fade(x,.01,.05)
    e=np.sqrt(np.maximum(1e-9,lp(x*x,12,1))); L=np.percentile(e,85); x=x*np.minimum(2,np.maximum(e,L*.12)/L)**-.35 # even out loud and soft words
    y=verb(np.r_[x,np.zeros(n_(.25),'f4')],'room',-19,tail=.2)[:len(x)+n_(.25)]; s=np.sqrt((x**2).mean()); y=y+fade(wind(len(y),sd),.18,.3)[:,None]*s*db(-29)
    y=y.mean(1); y=y*db(-17-ilufs(y)); y=limit(y.astype('f4'),-2); return fade(y,.004,.12)
def enc(x,f): subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ac','1','-ar',str(SR),'-i','-','-map_metadata','-1','-ar','32000','-c:a','libmp3lame','-b:a','48k',f],input=x.astype('f4').tobytes(),check=True)
if __name__=='__main__':
    A=argparse.ArgumentParser(); A.add_argument('--voice'); A.add_argument('--hear'); A.add_argument('--only'); A.add_argument('--dry'); a=A.parse_args(); T=lines(); sd=lambda s:int(hashlib.md5(s.encode()).hexdigest()[:6],16)
    if a.hear:
        os.makedirs(a.hear,exist_ok=True)
        for v in V: x=np.concatenate([np.r_[finish(older(dry(v,T[i]),V[v],sd(i)),sd(i)),np.zeros(n_(.55),'f4')] for i in HEAR]); enc(x,f'{a.hear}/dot_{v}.mp3'); print(v,V[v],round(len(x)/SR,1),'s',round(ilufs(x),1),'LUFS',flush=True)
    if a.voice or a.dry:
        O=G+'assets/voice/dot/'; os.makedirs(O,exist_ok=True); J={'voice':a.voice or 'recorded','lines':{}}
        if a.only and os.path.exists(O+'lines.json'): J['lines']=json.load(open(O+'lines.json'))['lines']
        for i,t in T.items():
            if a.only and i not in a.only.split(','): continue
            if a.dry:
                p=f'{a.dry}/{i}.wav'
                if not os.path.exists(p): print('no recording of',i); continue
                x,sr=sf.read(p,dtype='float32',always_2d=True); x=soxr.resample(x.mean(1),sr,SR).astype('f4')
            else: x=older(dry(a.voice,t),V[a.voice],sd(i))
            y=finish(x,sd(i)); enc(y,O+i+'.mp3'); J['lines'][i]=[hashlib.md5(open(O+i+'.mp3','rb').read()).hexdigest()[:6],round(len(y)/SR,2)]; print(i,round(len(y)/SR,1),'s',round(ilufs(y),1),'LUFS',round(tpk(y),1),'dBTP',flush=True)
        for f in os.listdir(O):
            if f.endswith('.mp3') and f[:-4] not in T: os.remove(O+f)
        json.dump(J,open(O+'lines.json','w'),separators=(',',':')); print(len(J['lines']),'lines',sum(os.path.getsize(O+f) for f in os.listdir(O))//1024,'KB')

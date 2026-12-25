"""Decodes every shipped file in a browser and checks what the engine will play: names, timing after the codec, level, clipping, tails and loop joins. python3 check.py"""
import asyncio,base64,glob,os,random,re,subprocess,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from lib import ilufs,mlufs,tpk,n_,SR
from scipy.signal import stft
from playwright.async_api import async_playwright
UI=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')); port=8700+random.randrange(90); SRC='/tmp/snd/out/'
GET="""async n=>{AU.want([n],1);while(!AU.bank[n]){if(AU.err)return{err:AU.err};await new Promise(r=>setTimeout(r,20))}const f=AU.bank[n],o=[];for(let c=0;c<f.b.numberOfChannels;c++){const u=new Uint8Array(f.b.getChannelData(c).buffer);let s='';for(let q=0;q<u.length;q+=32768)s+=String.fromCharCode.apply(null,u.subarray(q,q+32768));o.push(btoa(s))}const r={d:o,t0:f.t0,sr:f.b.sampleRate};delete AU.bank[n];return r}"""
async def main():
    sv=subprocess.Popen([sys.executable,'-m','http.server',str(port),'-d',UI],stdout=-3,stderr=-3); bad=0
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(); await pg.route('**/blank.html',lambda r:r.fulfill(body='<!doctype html><script src="audio.js"></script>',content_type='text/html'))
            for _ in range(25):
                try: await pg.goto(f'http://localhost:{port}/blank.html'); break
                except Exception: await asyncio.sleep(.2)
            T=await pg.evaluate("AU.T"); FX=await pg.evaluate("Object.keys(AU.FX)"); used=set()
            for f in glob.glob(UI+'/*.js')+glob.glob(UI+'/studio/ui/work/*.js')+glob.glob(UI+'/studio/fx/src/*.js'):
                if f.endswith('/audio.js'): continue
                for m in re.finditer(r"sfx\(([^)]{0,140})",open(f).read()): used|={q for q in re.findall(r"'([a-z]\w+)'",m[1].split(', {')[0])}
            words={'small','named','ink','letter','gem','cur','fog','bell','pack','full','th','unique','kept','drop','cast_','phys'}; print('called by the game but without a recording:',sorted(u for u in used if u not in T['snd'] and u not in words) or 'none'); print('recordings',len(T['snd']),'versions',sum(len(v[1]) for v in T['snd'].values()))
            import soundfile as sf; lag=[]; dl=[]
            for f in T['files']:
                r=await pg.evaluate(GET,f)
                if 'err' in r: print('FAIL',f,r['err']); bad+=1; break
                x=np.stack([np.frombuffer(base64.b64decode(q),np.float32) for q in r['d']],1); sr=r['sr']
                if x.shape[1]==1: x=np.repeat(x,2,1)
                if f.startswith('amb_'):
                    t0,L=T['amb'][f[4:]]; a=round((r['t0']+t0)*sr); e=a+round(L*sr); w=int(.05*sr); h=lambda s:np.abs(np.fft.rfft(x[s:s+4096].mean(1)*np.hanning(4096)))**2
                    step=np.abs(x[e-1]-x[a]).max(); usual=np.abs(np.diff(x[a:a+sr],axis=0)).max(); k=int(.1*sr); P=lambda s:np.abs(np.fft.rfft(x[s:s+k].mean(1)))**2; fq=np.fft.rfftfreq(k,1/sr); E=lambda s:np.array([10*np.log10(P(s)[(fq>=lo)&(fq<hi)].sum()+1e-9) for lo,hi in((40,160),(160,630),(630,2500),(2500,8000))]); same=np.abs(E(a-k)-E(e-k)).max(); before=10*np.log10((x[e-w:e]**2).mean()); after=10*np.log10((x[a:a+w]**2).mean()); m=x[a:e]; W=sr//2; lv=10*np.log10(np.array([(m[i:i+W]**2).mean() for i in range(0,len(m)-W,W)])+1e-9)
                    flag='' if step<usual and same<1.5 and tpk(x)<-1 else ' <<<'; bad+=bool(flag); print(f'{f:12} {L}s {sr}Hz I {ilufs(m if sr==SR else __import__("soxr").resample(m,sr,SR)):.1f}  join: step {step:.4f} (usual {usual:.4f}), level {before:.1f} to {after:.1f} dB, spectrum the same to {same:.2f} dB, half-second spread {lv.std():.1f} dB{flag}'); continue
                for n,(g,V) in T['snd'].items():
                    if g!=f: continue
                    for i,(off,d) in enumerate(V):
                        a=round((r['t0']+off)*sr); y=x[a:a+round((d+.03)*sr)]; q=mlufs(y); tp=tpk(y); end=20*np.log10(np.abs(y[-n_(.012):]).max()/np.abs(y).max()+1e-9); fl=[]
                        if os.path.exists(f'{SRC}{n}_{i}.wav'):
                            z,_=sf.read(f'{SRC}{n}_{i}.wav',dtype='float32'); u=z if z.ndim==1 else z.mean(1); v=y.mean(1); k=n_(.25); c=np.correlate(np.pad(v[:k],(200,200)),u[:k],'valid'); lag.append((int(np.argmax(np.abs(c)))-200)/SR*1000); dl.append(q-mlufs(z)); 
                            if n!='a_whale' and abs(lag[-1])>1.5: fl.append(f'late {lag[-1]:.1f} ms')
                            if abs(dl[-1])>1: fl.append(f'level {dl[-1]:+.1f}')
                        if tp>-1: fl.append(f'peak {tp:.1f}')
                        if end>-40: fl.append(f'tail {end:.0f}')
                        if fl: bad+=1; print(n,i,*fl)
            lag=sorted(map(abs,lag)); print(f'timing against the masters: 99% within {lag[int(len(lag)*.99)]:.2f} ms; level change in the codec: {min(dl):+.2f} to {max(dl):+.2f} dB'); print('flagged',bad); await b.close()
    finally: sv.kill()
asyncio.run(main())

"""The score's layers through the real engine, offline and measured. python3 score.py [map0 map1 map3 boss] [--late: the layers only arrive after 20 s, as on a slow line] [--wav DIR]
Each cue is played twice from its first note to well past its loop: as it is, and with the fight waking up (15 s), turning dangerous (35 s), a rush (55 s). The difference is the layers alone: they must sit on their files to the sample, before and after the loop."""
import asyncio,base64,json,os,random,subprocess,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from lib import ilufs,mlufs,tpk,SR
from scipy.signal import fftconvolve
from playwright.async_api import async_playwright
UI=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')); port=int(os.environ.get('GP',8207)); a=[x for x in sys.argv[1:] if x[0]!='-']; WAV=a.pop() if '--wav' in sys.argv else ''
RUN="""async([log,secs,flat,late])=>{const W=ms=>new Promise(r=>setTimeout(r,ms));let open;const gate=new Promise(r=>open=r);if(late&&!flat){const f=window.fetch;window.fetch=(u,...q)=>/_(pulse|tension)/.test(u)?gate.then(()=>f(u,...q)):f(u,...q)}AU.force=true;SND=false;MUS=true;if(flat){const f=window.fetch;window.fetch=(u,...q)=>f(u,...q).then(async r=>{if(!String(u).includes('loops.json'))return r;const j=await r.json();for(const k in j)delete j[k].layers;return new Response(JSON.stringify(j))})}
 AC=new OfflineAudioContext(2,secs*44100,44100);wakeAudio();let i=0;const st=.1,step=async t=>{while(i<log.length&&log[i][0]<=t){const[,n,...a]=log[i++];window[n](...a);await W(20)}AU.tick();let z=0;if(late&&t>=20)open();while((AU.info().busy||AU.info().coming&&(!late||t>=20))&&z++<4000)await W(20)};
 await step(0);await step(0);const got=AU.info();for(let k=1;k*st<secs-.1;k++)AC.suspend(k*st).then(async()=>{await step(k*st);AC.resume()});
 const b=await AC.startRendering(),o=[];for(let c=0;c<2;c++){const u=new Uint8Array(b.getChannelData(c).buffer);let s='';for(let q=0;q<u.length;q+=32768)s+=String.fromCharCode.apply(null,u.subarray(q,q+32768));o.push(btoa(s))}return{d:o,got,info:AU.info()}}"""
def rd(k): r=subprocess.run(['ffmpeg','-v','error','-i',f'{UI}/assets/mus/{k}.mp3','-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout; return np.frombuffer(r,np.float32)
def lag(x,y): c=fftconvolve(x,y[::-1]); i=int(np.argmax(np.abs(c))); return i-(len(y)-1),abs(c[i])/np.sqrt((x**2).sum()*(y**2).sum()+1e-12)
async def main():
    J=json.load(open(UI+'/assets/mus/loops.json')); sv=subprocess.Popen([sys.executable,'-m','http.server',str(port),'-d',UI],stdout=-3,stderr=-3); bad=0
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox'])
            for k in a or ['map0','map1','map3','boss']:
                g=J[k]; S=int(g['out']+22); st=['music','boss',{'bio':0,'boss':0}] if k=='boss' else ['music','map',{'bio':int(k[3:]),'boss':0}]; L=[[0]+st,[0,'mood',{'awake':0,'danger':0,'half':0}],[15,'mood',{'awake':1}],[35,'mood',{'danger':1}],[55,'scoreLift']]; X=[]
                for flat in (0,1):
                    pg=await b.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); await pg.route('**/blank.html',lambda r:r.fulfill(body='<!doctype html><script src="audio.js"></script>',content_type='text/html'))
                    for _ in range(25):
                        try: await pg.goto(f'http://localhost:{port}/blank.html'); break
                        except Exception: await asyncio.sleep(.2)
                    r=await pg.evaluate(RUN,[L,S,flat,'--late' in sys.argv]); X.append(np.stack([np.frombuffer(base64.b64decode(q),np.float32) for q in r['d']],1).copy()); await pg.close()
                    if not flat: got=r['info']
                x,y=X; d=(x-y).mean(1); q=lambda u,v:(ilufs(x[int(u*SR):int(v*SR)]),ilufs(y[int(u*SR):int(v*SR)])); print(k,'layers',got['layers'],'err',repr(got['err']))
                for n,u,v in (('walking',3,15),('awake',18,35),('danger',40,55),('rush',55.3,58.5),('to the loop',62,g['out']-2),('after it',g['out']+1,S-1)): m=q(u,v); print(f'   {n:12} {m[0]:6.1f} LUFS, without layers {m[1]:6.1f}')
                print('   true peak',round(tpk(x),1),'before',round(tpk(y),1),'| over .9:',int((np.abs(x)>.9).sum())); w=min(g.get('xf',2.5),g['in']); shift=g['out']-g['in']; ym=y.mean(1); bz=rd(k); ref={}
                for lab,u,v,off in (('first pass',40,54,0),('after the loop',g['out']+2,S-2,shift)): s=ym[int(u*SR):int(v*SR)]; l,co=lag(bz[int((u-off)*SR)-3000:int((v-off)*SR)+3000],s); ref[lab]=l-3000
                print('   the cue itself leaves the engine',{k_:round(-v_/SR*1000,2) for k_,v_ in ref.items()},'ms late (start and limiter)')
                for nm,f in g['layers'].items():
                    z=rd(f); T=(40,54)
                    for lab,u,v,off in (('first pass',*T,0),('after the loop',g['out']+2,S-2,shift)):
                        s=d[int(u*SR):int(v*SR)]; c=z[int((u-off)*SR)-3000:int((v-off)*SR)+3000]; l,co=lag(c,s); l=l-3000-ref[lab]; ok=abs(l)<=45; bad+=not ok; print(f'   {nm:8} {lab:15} {l/SR*1000:+.2f} ms from the cue (likeness {co:.2f})','' if ok else '<<<')
                i=int(g['out']*SR); W=int(.05*SR); e=np.array([(x[j:j+W]**2).mean() for j in range(i-3*SR,i+2*SR,W)]); print('   the join: level from',round(10*np.log10(e.min()),1),'to',round(10*np.log10(e.max()),1),'dB, largest step',round(float(np.abs(np.diff(x[i-2*SR:i+SR],axis=0)).max()),3),'usual',round(float(max(np.abs(np.diff(x[j*SR:(j+3)*SR],axis=0)).max() for j in range(36,int(g['out'])-6,3))),3))
                if WAV: import soundfile as sf; os.makedirs(WAV,exist_ok=True); sf.write(f'{WAV}/score_{k}.wav',x,SR,subtype='PCM_16')
            await b.close()
    finally: sv.kill()
    print('bad',bad)
asyncio.run(main())

"""Plays a logged fight (or a made-up one) through the real engine offline and measures the result.
python3 mix.py log.json from_ms seconds out_dir   renders four mixes: all, effects and ambience, music, stress. A log is [[ms, 'sfx'|'music'|'intensity', args...]...]; play.py makes one."""
import asyncio,base64,json,os,random,subprocess,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,soundfile as sf
from lib import ilufs,mlufs,tpk,kw,bp,SR
from playwright.async_api import async_playwright
UI=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')); port=8800+random.randrange(90)
RUN="""async([log,secs,snd,mus])=>{const W=ms=>new Promise(r=>setTimeout(r,ms));AU.force=true;AU.want(Object.keys(AU.T.files));while(Object.keys(AU.bank).length<Object.keys(AU.T.files).length)await W(100);
 AU.reset();SND=snd;MUS=mus;AC=new OfflineAudioContext(2,secs*44100,44100);wakeAudio();let i=0,mv=0,js=0;const I=[],st=.05;
 const step=async t=>{while(i<log.length&&log[i][0]/1000<=t){const[,n,...a]=log[i++];if(n==='sfx')sfx(...a);else if(n==='music'){music(...a);await W(30)}else if(n==='intensity')intensity(...a);else window[n](...a)}const q=performance.now();AU.tick();js+=performance.now()-q;let z=0;while((AU.info().busy||AU.info().coming)&&z++<400)await W(20);await W(0);mv=Math.max(mv,AU.info().voices);if(Math.round(t/st)%20==0)I.push(AU.info().I)};
 await step(0);for(let k=1;k*st<secs-.1;k++)AC.suspend(k*st).then(async()=>{await step(k*st);AC.resume()});
 const b=await AC.startRendering(),o=[];for(let c=0;c<2;c++){const u=new Uint8Array(b.getChannelData(c).buffer);let s='';for(let q=0;q<u.length;q+=32768)s+=String.fromCharCode.apply(null,u.subarray(q,q+32768));o.push(btoa(s))}
 return{d:o,mv,js,I,plays:AU.plays,err:AU.err,info:AU.info()}}"""
async def main():
    log=json.load(open(sys.argv[1])); a=float(sys.argv[2]); S=int(sys.argv[3]); O=sys.argv[4]; os.makedirs(O,exist_ok=True); M=[x for x in log if x[1]=='music' and x[0]<=a] or [[0,'music','map',{'bio':0,'boss':0}]]; I=[x for x in log if x[1]=='intensity' and x[0]<=a]
    L=[[0]+M[-1][1:]]+([[60]+I[-1][1:]] if I else [])+[[x[0]-a+1500]+x[1:] for x in log if a<x[0]<a+S*1000]
    N=['hit','crit','die','boom','cast_fire','cast_light','drop1','dropc','drop2','ouch','slam','mom','step','stagger','hit','hit','die']; random.seed(1); ST=[[0,'music','boss',{'bio':1,'boss':3}],[10,'intensity',1]]+sorted([[random.random()*11000+800,'sfx',random.choice(N),{'x':random.random(),'ty':random.choice(['fire','cold','light','void','phys'])}] for _ in range(900)],key=lambda x:x[0])
    sv=subprocess.Popen([sys.executable,'-m','http.server',str(port),'-d',UI],stdout=-3,stderr=-3)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox']); out={}
            for n,l,s,snd,mus in (('all',L,S,True,True),('sfx',L,S,True,False),('music',L,S,False,True),('stress',ST,13,True,True)):
                pg=await b.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); await pg.route('**/blank.html',lambda r:r.fulfill(body='<!doctype html><script src="audio.js"></script>',content_type='text/html'))
                for _ in range(25):
                    try: await pg.goto(f'http://localhost:{port}/blank.html'); break
                    except Exception: await asyncio.sleep(.2)
                r=await pg.evaluate(RUN,[l,s,snd,mus]); x=np.stack([np.frombuffer(base64.b64decode(q),np.float32) for q in r['d']],1).copy(); out[n]=x; sf.write(f'{O}/mix_{n}.wav',x,SR); await pg.close()
                print(f"{n:7} I {ilufs(x):6.1f}  max momentary {mlufs(x):6.1f}  true peak {tpk(x):5.1f} dB  samples over .9: {int((np.abs(x)>.9).sum())}  dc {x.mean():.5f}  voices {r['mv']}  plays {r['plays']}  engine {r['js']/s/10:.2f}% of a core  err '{r['err']}'  I {r['I'][::5]}")
            # masking: how far each effect stands over the score and the place, at the moment it lands
            e=lambda x,f: (bp(kw(x).astype('f4'),*f)**2).sum(1); W=int(.12*SR)
            for lab,f in (('low 40-160',(40,160)),('body 160-1200',(160,1200)),('crack 1.2-6k',(1200,6000))):
                A=e(out['sfx'],f); B=e(out['music'],f); D=[]
                for x in L:
                    if x[1]=='sfx' and x[2] in ('hit','crit','die','slam','ouch','boom') and x[0]/1000<S-1: i=int(x[0]/1000*SR); D.append(10*np.log10((A[i:i+W].mean()+1e-12)/(B[i:i+W].mean()+1e-12)))
                if D: print(f'blows over the score, {lab}: median {np.median(D):.1f} dB, worst tenth {np.percentile(D,10):.1f} dB ({len(D)} blows)')
            await b.close()
    finally: sv.kill()
asyncio.run(main())

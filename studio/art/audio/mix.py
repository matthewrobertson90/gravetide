# Renders a logged play session (or a synthetic stress test) through the whole engine offline: levels, clipping, loudness over time, spectrogram, CPU cost.
import asyncio,base64,json,sys,time,numpy as np
from scipy.signal import butter,sosfilt,stft,resample_poly
from scipy.io import wavfile
from playwright.async_api import async_playwright
H='/home/claude/studio/audio/'
RUN="""async([log,secs,snd,mus,stress])=>{
 AU.force=true;AU.look=.3;AU.want(Object.keys(AU.FX));AU.want(Object.keys(AU.IN));while(AU.info().left)await new Promise(r=>setTimeout(r,50));
 AU.reset();SND=snd;MUS=mus;AC=new OfflineAudioContext(2,secs*48000,48000);wakeAudio();let i=0,mv=0,mm=0,I=[],js=0;const st=.05;
 const step=t=>{const q=performance.now();while(i<log.length&&log[i][0]/1000<=t){const[,n,...a]=log[i++];if(n==='sfx')sfx(...a);else if(n==='music')music(...a);else if(n==='intensity')intensity(...a)}AU.tick();js+=performance.now()-q;const f=AU.info();mv=Math.max(mv,f.voices);mm=Math.max(mm,f.mus);if(Math.round(t/st)%40==0)I.push(f.I)};
 step(0);for(let k=1;k*st<secs-.1;k++)AC.suspend(k*st).then(()=>{step(k*st);AC.resume()});
 const t0=performance.now(),b=await AC.startRendering(),ms=performance.now()-t0;const o=[];for(let c=0;c<2;c++){const u=new Uint8Array(b.getChannelData(c).buffer);let s='';for(let q=0;q<u.length;q+=32768)s+=String.fromCharCode.apply(null,u.subarray(q,q+32768));o.push(btoa(s))}
 return{d:o,ms,js,mv,mm,I,plays:AU.plays,err:AU.err}}"""
async def render(pg,name,log,secs,snd=True,mus=True):
    pg=await PAGE(); r=await pg.evaluate(RUN,[log,secs,snd,mus,0]); a=np.stack([np.frombuffer(base64.b64decode(x),np.float32) for x in r['d']]); wavfile.write(f'{H}out/_{name}.wav',48000,(np.clip(a,-1,1).T*32767).astype(np.int16)); m=a.mean(0); await pg.close()
    k=sosfilt(butter(2,90,'hp',fs=48000,output='sos'),a,axis=1); w=48000; L=[10*np.log10((k[:,i:i+w]**2).mean(1).sum()+1e-12)-.7 for i in range(0,a.shape[1]-w,w)]
    act=[x for x in L if x>-60]; print(f"== {name}: peak {np.abs(a).max():.3f} over.96 {int((np.abs(a)>.955).sum())} dc {m.mean():.4f} loud mean {10*np.log10(np.mean([10**(x/10) for x in act])) if act else -99:.1f} max {max(L):.1f} | cost {r['ms']/secs/10:.1f}% of one core (js {r['js']/secs/10:.2f}%) voices {r['mv']} music {r['mm']} plays {r['plays']} err '{r['err']}'"); print('  per sec',' '.join(f'{x:.0f}' for x in L)); print('  intensity',r['I'])
    return a
def spec(items,out):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    f,ax=plt.subplots(len(items),1,figsize=(18,3.4*len(items)),squeeze=False)
    for x,(n,a) in zip(ax[:,0],items): m=resample_poly(a.mean(0),2,3); F,T,Z=stft(m,32000,nperseg=2048,noverlap=1024); D=20*np.log10(np.abs(Z)+1e-6); q=max(1,D.shape[1]//1400); D=D[:,:D.shape[1]//q*q].reshape(D.shape[0],-1,q).max(2); x.pcolormesh(np.linspace(0,T[-1],D.shape[1]),F[1:],D[1:],vmin=-95,vmax=-25,cmap='magma',rasterized=True); x.set_yscale('log'); x.set_ylim(30,16000); x.set_title(n)
    plt.tight_layout(); plt.savefig(out,dpi=70)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        async def page(): pg=await b.new_page(); pg.on('pageerror',lambda e:print('ERR',e.stack)); await pg.goto('file://'+H+'page.html'); return pg
        mode=sys.argv[1]; pg=None; global PAGE; PAGE=page
        if mode=='log':
            L=json.load(open(sys.argv[2])); t0=min(x[0] for x in L if x[1]=='music'); L=[[x[0]-t0]+x[1:] for x in L if x[1]!='mark']; S=int(L[-1][0]/1000)+9
            it=[('mix',await render(pg,'mix',L,S)),('music',await render(pg,'music',L,S,False,True)),('sfx',await render(pg,'sfx',L,S,True,False))]; spec(it,H+'out/_mix.png')
        if mode=='stress':
            N=['hit','crit','die','boom','cast_fire','drop1','dropc','drop2','ouch','slam','drop3','bossdie','mom','step']; import random; random.seed(1)
            L=[[0,'music','boss',{'bio':1,'boss':3}],[10,'intensity',1]]+sorted([[random.random()*19000,'sfx',random.choice(N),{'x':random.random(),'ty':random.choice(['fire','cold','light','void','phys'])}] for _ in range(4000)])
            a=await render(pg,'stress',L,20); await render(pg,'idle',[],20); await render(pg,'onlymusic',L[:2],20,False,True)
        if mode=='states':
            it=[]
            for n,L,S in [('town',[[0,'music','town']],40)]+[(f'map{b}',[[0,'music','map',{'bio':b,'boss':0}],[1,'intensity',.1],[9000,'intensity',.45],[18000,'intensity',.9]],27) for b in (range(6) if len(sys.argv)<3 else [0,3])]+[('boss',[[0,'music','boss',{'bio':1,'boss':3}],[1,'intensity',.5],[14000,'intensity',1]],28),('win',[[0,'music','win']],8),('lose',[[0,'music','lose']],9)]: it.append((n,await render(pg,'st_'+n,L,S,False,True)))
            spec(it[:4],H+'out/_st1.png'); spec(it[4:],H+'out/_st2.png')
        await b.close()
asyncio.run(main())

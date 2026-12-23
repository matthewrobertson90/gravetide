# Bakes every sound in headless Chromium, checks level, clipping, spectrum and length, writes WAVs to out/ and a table.
import asyncio,base64,json,sys,os,numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
from playwright.async_api import async_playwright
H='/home/claude/studio/audio/'; os.makedirs(H+'out',exist_ok=True)
JS="""async()=>{const t0=performance.now();AU.want(Object.keys(AU.FX));AU.want(Object.keys(AU.IN));while(AU.info().left)await new Promise(r=>setTimeout(r,50));window._t=performance.now()-t0;return {info:AU.info(),t:_t,n:Object.fromEntries(Object.entries(AU.bank).map(([k,v])=>[k,v.length]))}}"""
GET="""([n,i])=>{const b=AU.bank[n][i],o=[];for(let c=0;c<b.numberOfChannels;c++){const u=new Uint8Array(b.getChannelData(c).buffer.slice(0));let s='';for(let q=0;q<u.length;q+=32768)s+=String.fromCharCode.apply(null,u.subarray(q,q+32768));o.push(btoa(s))}return {d:o,x:AU.FX[n]?1:0,pk:(AU.FX[n]||AU.IN[n]).pk,len:(AU.FX[n]||AU.IN[n]).d}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(); pg.on('pageerror',lambda e:print('ERR',e.stack)); await pg.goto('file://'+H+'page.html')
        r=await pg.evaluate(JS); print('bake',r['info'],round(r['t']),'ms'); hp=butter(4,250,'hp',fs=32000,output='sos'); bad=0
        print(f"{'sound':14}{'n':>2} {'len':>5} {'peak':>5} {'loud':>6} {'phone':>6} {'cent':>5} {'dc':>7} {'end':>7}")
        for n in list(r['n']):
            for i in range(r['n'][n]):
                g=await pg.evaluate(GET,[n,i]); a=np.stack([np.frombuffer(base64.b64decode(x),np.float32) for x in g['d']]); m=a.mean(0); w=1600
                def loud(z): z=np.pad(z,(0,w)); e=np.convolve(z**2,np.ones(w)/w,'valid')[::200]; return 10*np.log10(e.max()+1e-12)
                S=np.abs(np.fft.rfft(m))**2; f=np.fft.rfftfreq(len(m),1/32000); cen=(S*f).sum()/S.sum(); pk=np.abs(a).max(); L=a.shape[1]/32000; ph=loud(sosfilt(hp,m)); end=np.abs(a[:,-32:]).max(); on=np.argmax(np.abs(m)>pk*.1)/32
                fl=[]
                if not np.isfinite(a).all(): fl.append('NAN')
                if abs(pk-g['pk'])>.01: fl.append('PEAK')
                if g['x'] and L>g['len']+.02: fl.append('CUT')
                if g['x'] and end>.01: fl.append('ENDCLICK')
                if ph<loud(m)-14: fl.append('PHONE-WEAK')
                if L<.03: fl.append('SHORT')
                if abs(m.mean())>.01: fl.append('DC')
                if g['x'] and L>=g['len']+.045: fl.append('fills')
                bad+=bool(fl)
                if i==0 or fl: print(f"{n:14}{i:2} {L:5.2f} {pk:5.2f} {loud(m):6.1f} {ph:6.1f} {cen:5.0f} {m.mean():7.4f} {end:7.4f} on{on:4.0f}ms {' '.join(fl)}")
                wavfile.write(f'{H}out/{n}_{i}.wav',32000,(a.T*32767).astype(np.int16))
        print('flagged',bad); await b.close()
asyncio.run(main())

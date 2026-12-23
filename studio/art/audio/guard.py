# Failure and toggle checks: no Web Audio, blocked audio, broken baking, flags, unhooked game, main thread cost of baking.
import asyncio
from playwright.async_api import async_playwright
P='file:///home/claude/studio/audio/page.html'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); E=[]
        async def pg(init=None,u=P,**k):
            c=await b.new_context(viewport={'width':390,'height':780},**k); g=await c.new_page(); g.on('pageerror',lambda e:E.append(str(e))); 
            if init: await g.add_init_script(init)
            await g.goto(u,wait_until='domcontentloaded'); return g
        T="()=>{wakeAudio();music('town');sfx('drop3');sfx('nonsense');intensity(.5);music('nowhere');return [AC&&AC.state,AU.err]}"
        g=await pg("delete window.AudioContext;delete window.webkitAudioContext;delete window.OfflineAudioContext;delete window.webkitOfflineAudioContext"); print('no web audio',await g.evaluate(T))
        g=await pg("window.AudioContext=function(){throw new Error('blocked')}"); print('constructor throws',await g.evaluate(T))
        g=await pg("OfflineAudioContext.prototype.startRendering=()=>Promise.reject(new Error('no'))"); print('baking fails',await g.evaluate(T))
        [await c.close() for c in b.contexts]; g=await pg(); print('no gesture',await g.evaluate(T)); await g.wait_for_timeout(300); await g.mouse.click(50,50); await g.evaluate("wakeAudio()"); await g.wait_for_timeout(12000); print('after tap',await g.evaluate("[AC.state,AU.info()]"))
        print('flags',await g.evaluate("""async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),o=[];MUS=false;await w(600);const a=AU.info().mus;await w(2500);o.push(['music off voices',AU.info().mus,AC.state]);SND=false;await w(2500);o.push(['both off',AC.state]);const n=AU.plays;sfx('hit');o.push(['plays while off',AU.plays-n]);SND=true;MUS=true;await w(1500);o.push(['back on',AC.state,AU.info().mus]);return o}"""))
        [await c.close() for c in b.contexts]; g=await pg(); print('longest main-thread block while baking (ms)',await g.evaluate("""async()=>{let m=0,l=performance.now(),on=true,n=0,slow=0;const f=()=>{const t=performance.now(),d=t-l;m=Math.max(m,d);if(d>25)slow++;n++;l=t;if(on)setTimeout(f,0)};f();AU.want(Object.keys(AU.FX));AU.want(Object.keys(AU.IN));while(AU.info().left)await new Promise(r=>setTimeout(r,50));on=false;return [m.toFixed(1),'over 25ms:',slow,'of',n,AU.info()]}"""))
        g=await pg(u='file:///home/claude/gravetide/index.html'); await g.wait_for_timeout(600); await g.mouse.click(200,600); await g.wait_for_timeout(1500); print('live game, no hooks',await g.evaluate("[AC&&AC.state,AU.info()]"))
        print('page errors',E); await b.close()
asyncio.run(main())

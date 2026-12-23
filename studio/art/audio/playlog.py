# Plays the hooked game copy (/tmp/aud) for real, logs every audio call, and times the engine on the main thread.
import asyncio,json,sys
from playwright.async_api import async_playwright
cls=sys.argv[1]; spd=int(sys.argv[2])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']); cx=await b.new_context(viewport={'width':390,'height':780})
        await cx.add_init_script("if(!localStorage['gravetide.save.v1'])localStorage['gravetide.save.v1']="+json.dumps(open(f'/tmp/s_{cls}.json').read()))
        pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e.stack)); await pg.goto('file:///tmp/aud/index.html',wait_until='domcontentloaded')
        await pg.evaluate("""()=>{window.LOG=[];window.cost=0;window.calls=0;window.maxc=0;const t0=performance.now();const w=(o,n)=>{const f=o[n];o[n]=(...a)=>{LOG.push([performance.now()-t0,n,...a]);const q=performance.now();f(...a);const d=performance.now()-q;cost+=d;calls++;maxc=Math.max(maxc,d)}};w(window,'sfx');w(window,'music');w(window,'intensity')}""")
        await pg.mouse.click(200,300); await pg.wait_for_timeout(300); await pg.evaluate("shut();town('atlas')"); 
        for _ in range(100):
            if not await pg.evaluate("AU.info().left"): break
            await pg.wait_for_timeout(500)
        print('ready',await pg.evaluate("[AC.state,AU.info()]")); await pg.wait_for_timeout(9000); await pg.evaluate("LOG.push([performance.now(),'mark'])")
        await pg.evaluate("(()=>{const n=ATLAS.filter(n=>isOpen(h,n.id)&&!h.done[n.id]).sort((a,b)=>b.tier-a.tier)[0];const s=nodeState(n.id);fight(mapInfo(h,n.id,1,s.m));shut();auto=true;F.speed="+str(spd)+"})()")
        mv=0; mus=0; hist=[]
        for k in range(400):
            await pg.wait_for_timeout(500); i=await pg.evaluate("AU.info()"); mv=max(mv,i['voices']); mus=max(mus,i['mus']); hist.append(i['I'])
            if await pg.evaluate("!C"): break
        await pg.wait_for_timeout(2000); await pg.evaluate("acts.done&&acts.done()"); await pg.wait_for_timeout(8000)
        print('voices max',mv,'music voices max',mus,'I',[round(x,2) for x in hist[::6]]); print(await pg.evaluate("[AU.info(),{calls,cost,maxc,secs:LOG.at(-1)[0]/1000}]"))
        json.dump(await pg.evaluate("LOG"),open(f'/tmp/log_{cls}.json','w')); await b.close()
asyncio.run(main())

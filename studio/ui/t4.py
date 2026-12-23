"""Signatures: each class at rest, charged and explained. python t4.py WxH"""
import asyncio,json,sys
from playwright.async_api import async_playwright
W,H=map(int,sys.argv[1].split('x')); U='file:///home/claude/studio/ui/site/index.html'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--allow-file-access-from-files']); pg=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=1.5 if W<500 else 1); pg.on('pageerror',lambda e:print('ERR',e.stack))
        await pg.goto(U,wait_until='domcontentloaded'); await pg.wait_for_function("$('load').hidden"); await pg.wait_for_timeout(500); await pg.screenshot(path=f'shots/s_{W}_start.png'); await pg.evaluate("$('start').scrollTop=99999"); await pg.wait_for_timeout(200); await pg.screenshot(path=f'shots/s_{W}_start2.png')
        for c in sys.argv[2:] or ('pyre','storm','reaver','stalker','binder'):
            await pg.evaluate("uSkip();shut();startScreen()"); await pg.click(f'[data-v={c}]'); await pg.wait_for_function("$('load').hidden"); await pg.evaluate("DB.seen=1;DB.spd=3;h.lvl=12;h.xp=0;changed();acts.map('m1')"); await pg.wait_for_timeout(400)
            if c=='pyre': await pg.screenshot(path=f'shots/s_{W}_map.png')
            await pg.evaluate("shut();fight(mapInfo(h,'m4',0,[]))"); await pg.wait_for_function("!F.busy()&&!handRaf",timeout=60000); await pg.wait_for_timeout(600); await pg.screenshot(path=f'shots/s_{W}_{c}0.png'); await pg.evaluate("acts.coachoff()")
            for k in range(60):
                await pg.wait_for_timeout(120)
                if await pg.evaluate("!C||!!C.over"): break
                if await pg.evaluate("!!C.offer&&!$('boons').hidden"): await pg.evaluate("acts.boon(0)"); continue
                if await pg.evaluate("F.busy()"): continue
                if await pg.evaluate("""(()=>{const s=V.sig;if(!s)return 0;return s.k=='light'?s.on:s.k=='thunder'?s.n==s.need-1&&s.owed.length>0:s.k=='slate'?s.v>=1&&s.pct>12:s.k=='stash'?s.cards.length:s.names.length>1&&Math.max(...s.names.map(n=>n.k))>2})()"""): break
                await pg.evaluate("(c)=>{if(c=='reaver'&&C.turn<3||c=='stalker'&&!C.hand.some(x=>x.st)&&C.played>0)return $('endt').click();const i=C.hand.findIndex(x=>C.canPay(x)&&C.K[x.s].kind=='skill');if(i<0)return $('endt').click();const b=C.best(C.K[C.hand[i].s]);tryPlay(i,b?.y||0,b?.c||0)}",c)
            try: await pg.wait_for_function("!C||!F.busy()&&!handRaf",timeout=40000)
            except Exception: print('busy')
            await pg.wait_for_timeout(300); print(c,k,await pg.evaluate("C?JSON.stringify(V.sig).slice(0,200):'over'"),await pg.evaluate("(()=>{const e=$('sig').querySelector('em');return e?[e.scrollWidth,e.clientWidth,$('sig').innerText]:0})()")); await pg.screenshot(path=f'shots/s_{W}_{c}1.png')
            if await pg.evaluate("!!C"): await pg.evaluate("acts.sig()"); await pg.wait_for_timeout(400); await pg.screenshot(path=f'shots/s_{W}_{c}2.png'); await pg.evaluate("shut();C.over='lost';C.ev=[];F.q=[];ended=true;finish();shut()")
        await b.close()
asyncio.run(main())

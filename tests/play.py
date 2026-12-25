"""One sitting by hand on a phone-sized page: new salvor, haul the launch, drag and tap cards, blessings, the haul, a tree stone, upgrades, a reload mid-map, then frame cost."""
import asyncio,os
from playwright.async_api import async_playwright
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':780},has_touch=True); pg=await cx.new_page(); errs=[]; pg.on('pageerror',lambda e:(errs.append(str(e)),print('ERR',(e.stack or str(e))[:600]))); ev=pg.evaluate
        up=lambda:pg.wait_for_function("$('load').hidden",timeout=60000)
        async def idle():
            for _ in range(150):
                await pg.wait_for_timeout(50)
                if await ev("!C||!F.busy()&&!C.ev.length||!!document.querySelector('#fellv:not(.off)')"): return
        await pg.goto('file://'+G+'/index.html',wait_until='domcontentloaded'); await up(); await pg.click('[data-a=begin]'); await ev("acts.sdot(2)"); await pg.wait_for_function("$('start').dataset.i=='2'"); await pg.wait_for_timeout(400); await pg.click('.go[data-v=reaver]'); await pg.fill('#fnm','Old Tester'); await pg.click('form[data-f=name] .go')
        # the opening pages, then out to the slipway as somebody who knows the game; the taught first map has its own test
        await pg.wait_for_function("!!document.querySelector('#gopen')||!$('town').hidden",timeout=20000)
        if await ev("!!document.querySelector('#gopen')"): await pg.click('#gopen [data-a=gdvet]')
        await up(); await pg.wait_for_function("!$('town').hidden",timeout=20000); await pg.wait_for_timeout(500); print('signed on as',await ev("[h.name,h.jr.length,DB.heroes.length]"))
        # Set out
        r=await ev("(()=>{const a=document.querySelector('[data-a=hbhaul]').getBoundingClientRect();return [a.x+a.width/2,a.y+a.height/2]})()"); await pg.mouse.click(*r); await pg.wait_for_function("!!C&&$('load').hidden",timeout=60000); await pg.wait_for_timeout(400); await ev("$('ov').hidden||shut();acts.coachoff()"); await idle(); boons=0
        # drag one card on to the field
        i=await ev("C.hand.findIndex((c,i)=>uFront[i]===i&&['main','second'].includes(c.s)&&C.canPay(c))"); await pg.wait_for_timeout(700); bx=await ev(f"(()=>{{const r=$('hand').children[{i}].getBoundingClientRect();return [r.x+20,r.y+40]}})()"); n0=await ev("C.played")
        await pg.mouse.move(*bx); await pg.mouse.down(); await pg.mouse.move(bx[0],bx[1]-80,steps=4); await pg.mouse.move(200,190,steps=6); await pg.wait_for_timeout(80); await pg.mouse.up(); await idle(); print('drag played',n0,await ev("C?C.played:'map over'"))
        await ev("DB.spd=3;if(F)F.speed=3")
        for t in range(500):
            if await ev("!!document.querySelector('#fellv button')&&(document.querySelector('#fellv button').click(),true)"): await pg.wait_for_timeout(300) # a fall waits for you to get up
            await idle()
            if await ev("!C"): break
            if await ev("!$('ov').hidden&&!!C?.offerFog"): await ev("acts.fogno()"); continue
            if await ev("!$('boons').hidden"): await pg.click('#boons button >> nth=1'); boons+=1; continue
            if await ev("!!C&&!C.over&&uIdle()&&C.doTactic(BOARD.tactics(C))&&(F.pull(),true)"): continue # walks, strikes and shoves as the autopilot would; cards go in by touch
            i=await ev("!C||C.offer||C.offerFog||C.over?-2:C.hand.findIndex((c,i)=>uFront[i]===i&&C.canPay(c)&&c.s!='rite'&&!uFar(c))")
            if i==-2: continue
            if i<0: await pg.click('#endt'); continue
            for _ in range(2): await ev(f"(()=>{{const e=$('hand').children[{i}];if(!e)return;const r=e.getBoundingClientRect(),o={{bubbles:true,clientX:r.x+15,clientY:r.y+50,pointerId:5,pointerType:'touch'}};e.dispatchEvent(new PointerEvent('pointerdown',o));e.dispatchEvent(new PointerEvent('pointerup',o))}})()")
        print('turn loops',t,'boons',boons,await ev("[$('sheet').querySelector('h1')?.textContent,h.lvl,h.bag.length]"))
        won=await ev("acts._r.r.won"); await ev("uSkip();document.querySelector('#keptm')?.remove();acts._end()"); await pg.wait_for_timeout(300)
        if won: await pg.click('.pick button >> nth=0')
        await pg.wait_for_timeout(300); await pg.click('[data-a=done]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a=tab][data-v=tree]'); await pg.wait_for_timeout(500); print('tree opens with',await ev("[treePoints(h),h.tree.length]")); await ev("shut()")
        await pg.click('[data-a=tab][data-v=gear]'); await pg.wait_for_timeout(300)
        if await ev("!document.querySelector('[data-a=wearall]').disabled"): await pg.click('[data-a=wearall]'); print('worn',await ev("Object.keys(h.gear).length"))
        await ev("DB.spd=2;fight(mapInfo(h,'m0',0,[]));auto=true"); await pg.wait_for_timeout(5000); l0=await ev("[h.pending?.loot.length,h.bag.length]"); await pg.reload(wait_until='domcontentloaded'); await up(); print('title greets',await ev("document.querySelector('.tcard .nm')?.textContent")); await pg.click('[data-a=fplay]'); await pg.wait_for_function("!$('town').hidden"); print('pending, bag before',l0,'after',await ev("[h.pending,h.bag.length]"))
        await pg.set_viewport_size({'width':360,'height':640}); await ev("shut();fight(mapInfo(h,'m0',0,[]))"); await pg.wait_for_timeout(1200); print('overflow',await ev("document.documentElement.scrollWidth"))
        await ev("auto=true;F.speed=1"); print('ms/frame',await ev("new Promise(r=>{let n=0,t=0;const o=F.draw.bind(F);F.draw=d=>{const a=performance.now();o(d);t+=performance.now()-a;if(++n==120)r((t/n).toFixed(2))}})")); print('page errors',len(errs)); await b.close()
asyncio.run(main())

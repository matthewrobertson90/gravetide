import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); n=0
        for c in ['binder','storm','reaver','stalker','pyre']:
            cx=await b.new_context(viewport={'width':390,'height':780}); await cx.add_init_script("if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+json.dumps(open(f'/tmp/s_{c}.json').read().replace('"cls"','"gen":5,"cls"')))
            pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',c,e.stack))
            await pg.goto('file:///home/claude/gravetide/index.html',wait_until='domcontentloaded'); await pg.wait_for_timeout(300)
            if c=='binder':
                await pg.screenshot(path='/tmp/a0.png')
                for i,t in enumerate(['gear','skills','tree','hero']):
                    await pg.click(f'[data-a=tab][data-v={t}]'); await pg.wait_for_timeout(150)
                    if t=='tree': await pg.evaluate("acts.node(97)")
                    await pg.screenshot(path=f'/tmp/a{i+1}.png')
                await pg.evaluate("tab='gear';town();acts.item(h.bag.find(x=>x.r==2).id)"); await pg.screenshot(path='/tmp/a5.png')
                await pg.evaluate("shut();acts.supsl('main.0')"); await pg.wait_for_timeout(250); await pg.screenshot(path='/tmp/a6.png'); await pg.evaluate("shut()")
            await pg.evaluate("(()=>{const n=ATLAS.filter(n=>isOpen(h,n.id)&&!h.done[n.id]).sort((a,b)=>b.tier-a.tier)[0];const s=nodeState(n.id);fight(mapInfo(h,n.id,1,s.m));auto=true})()")
            await pg.wait_for_timeout(2600); await pg.screenshot(path=f'/tmp/b_{c}.png')
            await pg.evaluate("F.speed=3")
            for k in range(90):
                await pg.wait_for_timeout(500)
                if await pg.evaluate("!!(C&&C.boss&&F.V.has(C.boss.id))") and not await pg.evaluate("window._s"): await pg.evaluate("window._s=1;F.speed=1"); await pg.wait_for_timeout(1700); await pg.screenshot(path=f'/tmp/c_{c}.png'); await pg.evaluate("F.speed=3")
                if await pg.evaluate("!C"): break
            await pg.wait_for_timeout(300); await pg.screenshot(path=f'/tmp/d_{c}.png'); print(c,k,await pg.evaluate("[$('sheet').querySelector('h1')?.textContent,h.bag.length,C&&[C.turn,C.over,F.q.length,C.wi]]"))
        await b.close()
asyncio.run(main())

import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--allow-file-access-from-files']); cx=await b.new_context(viewport={'width':390,'height':780}); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e.stack))
        await pg.goto('file:///home/claude/gravetide/index.html'); await pg.wait_for_timeout(600)
        print(await pg.evaluate("[Object.keys(RITES).filter(k=>!['warhorn','hex','slipstream','bastion','bloodletting','detonate','undertow'].includes(k)),BOONS.map(b=>b[0]).filter(n=>!U_BOON[n]),Object.values(U_BOON).filter(g=>!gemOf(g).ic)]"))
        for c in ('pyre','storm','reaver','stalker','binder'):
            await pg.evaluate(f"startScreen()"); await pg.click(f'[data-v={c}]'); await pg.evaluate("DB.seen=1;DB.spd=3;fight(mapInfo(h,'m0',0,[]));auto=true")
            for k in range(110):
                await pg.wait_for_timeout(500)
                if await pg.evaluate("!C"): break
            await pg.wait_for_timeout(700); print(c,k,await pg.evaluate("[$('sheet').querySelector('h1')?.textContent,h.lvl,h.bag.length,document.querySelectorAll('.card.fly').length]")); await pg.evaluate("acts._gp=acts._r.r.choice?.[0];acts.done()")
            for t in ('gear','skills','tree','hero','atlas'): await pg.click(f'[data-a=tab][data-v={t}]')
        s=await pg.evaluate("localStorage['gravetide.save.v1'].length"); await pg.reload(); await pg.wait_for_timeout(400); print('save',s,await pg.evaluate("[DB.heroes.length,h.cls]")); await b.close()
asyncio.run(main())

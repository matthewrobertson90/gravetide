import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--allow-file-access-from-files']); pg=await b.new_page(viewport={'width':390,'height':780}); pg.on('pageerror',lambda e:print('ERR',e.stack))
        await pg.goto('file:///home/claude/gravetide/index.html'); await pg.click('[data-v=reaver]'); await pg.evaluate("DB.seen=1;fight(mapInfo(h,'m0',0,[]));auto=true")
        for i in range(60):
            await pg.wait_for_timeout(300)
            if await pg.evaluate("C&&C.loot.length>=2&&(h.pending?.loot.length||0)>=2"): break
        q=await pg.evaluate("[h.pending?.loot.length,h.bag.length,!!C]"); await pg.reload(); await pg.wait_for_function("$('load').hidden"); print('before reload',q,'after',await pg.evaluate("[h.pending,h.bag.length,$('toast').textContent]"))
        for i in range(3): await pg.evaluate("fight(mapInfo(h,'m0',0,[]))"); await pg.wait_for_timeout(300)
        await pg.evaluate("auto=false"); await pg.wait_for_timeout(1500)
        for k in ('1','1'): await pg.keyboard.press(k); await pg.wait_for_timeout(700)
        print('keyboard played',await pg.evaluate("C.played+C.turn*10")); await b.close()
asyncio.run(main())

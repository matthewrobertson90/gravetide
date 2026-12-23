import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--allow-file-access-from-files']); pg=await b.new_page(viewport={'width':360,'height':640},device_scale_factor=1.5); pg.on('pageerror',lambda e:print('ERR',e.stack))
        await pg.goto('file:///home/claude/studio/ui/site/index.html',wait_until='domcontentloaded'); await pg.wait_for_function("$('load').hidden"); await pg.click('[data-v=stalker]'); await pg.wait_for_function("$('load').hidden"); await pg.evaluate("DB.seen=1;DB.spd=3;h.lvl=12;changed();DB.sigs={stalker:1};fight(mapInfo(h,'m4',0,[]))"); await pg.wait_for_function("!F.busy()&&!handRaf",timeout=60000)
        for i in range(4):
            await pg.evaluate("if(C&&!C.over)$('endt').click()"); await pg.wait_for_timeout(900); await pg.wait_for_function("!C||!F.busy()&&!handRaf",timeout=60000); await pg.wait_for_timeout(900)
            print(await pg.evaluate("C&&[V.sig.cards.length,[...U_CS.values()].map(s=>[s.el.className.includes('stash')?'S':'-',s.x|0,s.y|0,s.tx|0,s.ty|0,+(s.wait||0).toFixed(2),s.el.isConnected].join(' ')),handRaf]"))
        await pg.screenshot(path='shots/stash.png'); await b.close()
asyncio.run(main())

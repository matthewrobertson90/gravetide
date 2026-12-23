import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':780}); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e.stack)); pg.on('console',lambda m:print('LOG',m.text[:200]) if 'GRAVE' in m.text else None)
        try:
            await pg.route('**/battle.js*',lambda r:r.fulfill(path='/home/claude/studio/fx/battle.new.js',content_type='text/javascript')); await pg.route('https://**',lambda r:r.abort())
            await pg.goto('file:///home/claude/gravetide/index.html',wait_until='load'); await pg.evaluate("(()=>{h=newHero('pyre');h.lvl=20;DB.heroes=[h];DB.seen=1;$('start').hidden=true;$('ov').hidden=true;P0=power(h);fight(mapInfo(h,'m4',1,[]));auto=true})()"); 
            for i in range(20):
                await pg.wait_for_timeout(500)
                if i==5: await pg.screenshot(path='raw/flat.png')
            print(await pg.evaluate("[F.g?'gl':'flat',F.dead2d,C&&C.turn,C&&C.kills,F.q.length]"))
        finally: await b.close()
asyncio.run(main())

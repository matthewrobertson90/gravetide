import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        for name,w,hh in [('m',390,780),('d',900,760)]:
            pg=await b.new_page(viewport={'width':w,'height':hh},device_scale_factor=1)
            pg.on('pageerror',lambda e:print('ERR',e)); pg.on('console',lambda m:print('LOG',m.text) if m.type=='error' and 'ERR_' not in m.text else None)
            await pg.goto('file:///home/claude/gravetide/index.html',wait_until='domcontentloaded'); await pg.wait_for_timeout(700)
            await pg.screenshot(path=f'/tmp/{name}0.png')
            await pg.click('[data-v=pyre]'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'/tmp/{name}1.png')
            await pg.click('.over .go'); await pg.wait_for_timeout(200); await pg.screenshot(path=f'/tmp/{name}2.png')
            await pg.click('[data-a=enter]'); await pg.wait_for_timeout(300); await pg.click('#sheet .go'); await pg.wait_for_timeout(1800)
            await pg.evaluate("select(C.hand.findIndex(c=>c.s=='main'))"); await pg.wait_for_timeout(300); await pg.screenshot(path=f'/tmp/{name}3.png')
            await pg.evaluate("tryPlay(sel,...aimC)"); await pg.wait_for_timeout(330); await pg.screenshot(path=f'/tmp/{name}4.png')
        await b.close()
asyncio.run(main())

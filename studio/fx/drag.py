import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        for f in ('/home/claude/studio/fx/src/battle_old.js','/home/claude/gravetide/battle.js'):
            cx=await b.new_context(viewport={'width':390,'height':780},has_touch=True); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e.stack)); await pg.route('**/battle.js*',lambda r:r.fulfill(path=f,content_type='text/javascript')); await pg.route('https://**',lambda r:r.abort())
            await pg.goto('file:///home/claude/gravetide/index.html',wait_until='load'); await pg.evaluate("(()=>{h=newHero('reaver');DB.heroes=[h];DB.seen=1;$('start').hidden=true;$('ov').hidden=true;fight(mapInfo(h,'m0',0,[]))})()"); await pg.wait_for_timeout(2500)
            i=await pg.evaluate("C.hand.findIndex(c=>c.s=='main'&&C.canPay(c))"); bx=await pg.evaluate(f"(()=>{{const r=$('hand').children[{i}].getBoundingClientRect();return [r.x+20,r.y+40]}})()")
            await pg.mouse.move(*bx); await pg.mouse.down(); await pg.mouse.move(bx[0],bx[1]-80,steps=4); await pg.mouse.move(200,230,steps=6); await pg.wait_for_timeout(80); print(f[-14:],i,'aim',await pg.evaluate("!!F.aim"),await pg.evaluate("document.elementFromPoint(200,230).id")); await pg.mouse.up(); await pg.wait_for_timeout(900); print('played',await pg.evaluate("C.played")); await cx.close()
        await b.close()
asyncio.run(main())

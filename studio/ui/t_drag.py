import asyncio,json
from playwright.async_api import async_playwright
SAVE=json.load(open('/home/claude/studio/ui/save.json'))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--allow-file-access-from-files']); cx=await b.new_context(viewport={'width':390,'height':780},device_scale_factor=1.5,has_touch=True)
        await cx.add_init_script("if(!localStorage['gravetide.save.v1'])localStorage['gravetide.save.v1']="+json.dumps(json.dumps(SAVE)))
        pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e.stack)); await pg.goto('file:///home/claude/studio/ui/site/index.html'); await pg.wait_for_timeout(500)
        await pg.evaluate("h.skills.main.id='stormleash';h.skills.second.id='starfall';changed();fight(mapInfo(h,'m3',1,[]))"); 
        for i in range(3): await pg.wait_for_timeout(110); await pg.screenshot(path=f'shots/dr_deal{i}.png')
        await pg.wait_for_timeout(2500)
        i=await pg.evaluate("C.hand.findIndex(c=>c.s=='main'&&C.canPay(c))"); r=await pg.evaluate(f"(()=>{{const r=$('hand').children[{i}].getBoundingClientRect();return [r.x+24,r.y+50]}})()"); n0=await pg.evaluate("C.played")
        await pg.mouse.move(*r); await pg.mouse.down(); await pg.mouse.move(r[0],r[1]-80,steps=4); await pg.mouse.move(200,260,steps=6); await pg.wait_for_timeout(250); await pg.screenshot(path='shots/dr_drag.png'); await pg.mouse.up(); await pg.wait_for_timeout(130); await pg.screenshot(path='shots/dr_play.png'); await pg.wait_for_timeout(1500)
        print('played',n0,await pg.evaluate("C.played"),'overflow',await pg.evaluate("document.documentElement.scrollWidth"))
        await pg.evaluate("C.offer=[BOONS[4],BOONS[8],BOONS[5]]"); await pg.wait_for_timeout(900); await pg.screenshot(path='shots/dr_boon.png'); await pg.click('#boons button >> nth=1'); await pg.wait_for_timeout(300)
        await pg.evaluate("for(let i=0;i<4;i++)C.hand.push({...C.hand[0],u:9000+i});hand();select(4)"); await pg.wait_for_timeout(1200); await pg.screenshot(path='shots/dr_nine.png')
        await b.close()
asyncio.run(main())

import asyncio,json,subprocess
from playwright.async_api import async_playwright
async def main():
    sv=subprocess.Popen(['python3','-m','http.server','8999','-d','/home/claude/gravetide'],stdout=-3,stderr=-3)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); cx=await b.new_context(viewport={'width':390,'height':780}); await cx.add_init_script("if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+json.dumps(open('mid.json').read().replace('"cls"','"gen":5,"cls"'))); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e.stack[:300]))
            await pg.wait_for_timeout(400); await pg.goto('http://localhost:8999/index.html'); await pg.wait_for_function("document.getElementById('load').hidden",timeout=40000); await pg.wait_for_timeout(500)
            # empty hook, drag a lure up to hook 2
            await pg.click('.cup[data-i="0"]'); await pg.wait_for_timeout(500); r=await pg.locator('.lu').nth(1).bounding_box(); c=await pg.locator('.cup[data-i="1"]').bounding_box()
            await pg.mouse.move(r['x']+30,r['y']+30); await pg.mouse.down(); 
            for i in range(1,9): await pg.mouse.move(r['x']+30+(c['x']+30-r['x']-30)*i/8, r['y']+30+(c['y']+50-r['y']-30)*i/8); await pg.wait_for_timeout(20)
            await pg.screenshot(path='/tmp/hb/d1.png'); await pg.mouse.up(); print('lures',await pg.evaluate('HB.S.l')); await pg.click('.ltray button[data-a=hbclose]'); await pg.wait_for_timeout(300)
            # keyboard: tab to roll, then flags reachable
            print('focusables',await pg.evaluate("[...document.querySelectorAll('#hb button:not(:disabled)')].length"))
            # atlas pan and frame time
            await pg.evaluate("HB.open('sea')"); await pg.wait_for_timeout(900); t=await pg.evaluate("""async()=>{const v=document.getElementById('tbl');let n=0;const t0=performance.now();const f=x=>v.dispatchEvent(new PointerEvent(x,{pointerId:7,clientX:200-n*3,clientY:400,bubbles:true}));f('pointerdown');for(;n<60;n++){f('pointermove');await new Promise(requestAnimationFrame)}f('pointerup');return (performance.now()-t0)/60}"""); print('pan ms/frame',t)
            await pg.mouse.move(200,400); await pg.mouse.wheel(0,-300); await pg.click('#lc-m24',force=True); await pg.wait_for_timeout(600); print('sel',await pg.evaluate('HB.S.sel'))
            # tap loop: take chart, drag lever
            await pg.click('[data-a=hbuse]'); await pg.wait_for_timeout(700); e=await pg.locator('.hd2').bounding_box(); await pg.mouse.move(e['x']+36,e['y']+36); await pg.mouse.down()
            for i in range(1,12): await pg.mouse.move(e['x']+36+i*27,e['y']+36); await pg.wait_for_timeout(16)
            await pg.screenshot(path='/tmp/hb/d2.png'); await pg.mouse.up(); await pg.wait_for_timeout(5000); print('in fight',await pg.evaluate("!!C&&!document.getElementById('fight').hidden")); await b.close()
    finally: sv.kill()
asyncio.run(main())

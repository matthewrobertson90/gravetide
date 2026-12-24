import asyncio,json,sys,subprocess
from playwright.async_api import async_playwright
W,H=int(sys.argv[1]),int(sys.argv[2])
async def main():
    sv=subprocess.Popen(['python3','-m','http.server','8766','-d','/home/claude/gravetide'],stdout=-3,stderr=-3)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); I=[]
            async def shot(pg,n): await pg.screenshot(path=f'/tmp/tr_{n}.png'); I.append(f'/tmp/tr_{n}.png')
            pg=await b.new_page(viewport={'width':W,'height':H}); pg.on('pageerror',lambda e:print('ERR',e.stack[:500])); pg.on('response',lambda r:print('404',r.url) if r.status==404 and 'assets' in r.url and '-v' in sys.argv else None)
            await pg.goto('http://localhost:8766/index.html',wait_until='domcontentloaded'); await pg.wait_for_timeout(2500); await shot(pg,'start'); await pg.close()
            cx=await b.new_context(viewport={'width':W,'height':H}); await cx.add_init_script("if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+json.dumps(open('/home/claude/studio/s_reaver.json').read().replace('"cls"','"gen":5,"cls"'))); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e.stack[:500]))
            await pg.goto('http://localhost:8766/index.html',wait_until='domcontentloaded'); await pg.wait_for_timeout(2500); await shot(pg,'atlas')
            for t in ['gear','skills','tree','hero']: await pg.evaluate(f"acts.tab('{t}')"); await pg.wait_for_timeout(1000); await shot(pg,t)
            await pg.evaluate("acts.tab('gear');acts.item(h.bag.find(x=>x.r==3).id)"); await pg.wait_for_timeout(900); await shot(pg,'item')
            await pg.evaluate("shut();DB.spd=3;fight(mapInfo(h,ATLAS.filter(n=>n.tier==5)[1].id,0,[]));auto=true"); 
            for _ in range(200):
                await pg.wait_for_timeout(400)
                if await pg.evaluate("!C"): break
            await pg.wait_for_timeout(4500); await shot(pg,'end'); await b.close()
        from PIL import Image
        n=4 if W<600 else 3; s=Image.new('RGB',(W*n,H*((len(I)+n-1)//n)))
        for i,f in enumerate(I): s.paste(Image.open(f),(i%n*W,i//n*H))
        s.save('/tmp/tour.png')
    finally: sv.kill()
asyncio.run(main())

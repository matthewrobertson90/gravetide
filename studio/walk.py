import asyncio,json,sys,subprocess
from playwright.async_api import async_playwright
# walk.py out W H cls bio tier n_actions every
o,W,H,c,bio,tier,n,ev=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],int(sys.argv[5]),int(sys.argv[6]),int(sys.argv[7]),int(sys.argv[8])
async def main():
    sv=subprocess.Popen(['python3','-m','http.server','8766','-d','/home/claude/gravetide'],stdout=-3,stderr=-3)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); cx=await b.new_context(viewport={'width':W,'height':H}); await cx.add_init_script("if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+json.dumps(open(f'/home/claude/studio/s_{c}.json').read().replace('"cls"','"gen":5,"cls"')))
            pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e.stack[:600])); await pg.goto('http://localhost:8766/index.html',wait_until='domcontentloaded'); await pg.wait_for_timeout(2500)
            await pg.evaluate(f"(()=>{{const n=ATLAS.filter(n=>n.bio=={bio}).sort((a,b)=>Math.abs(a.tier-{tier})-Math.abs(b.tier-{tier}))[0];fight(mapInfo(h,n.id,1,[]));}})()"); await pg.wait_for_timeout(3500); I=[]
            for i in range(n):
                await pg.evaluate("(()=>{if(C.over)return;if(C.offer)return C.takeBoon(0);C.autoStep();F.pull();hand()})()")
                for _ in range(60):
                    await pg.wait_for_timeout(150)
                    if not await pg.evaluate("F.busy()"): break
                if i%ev==ev-1: await pg.wait_for_timeout(300); await pg.screenshot(path=f'/tmp/wk{len(I)}.png'); I.append(f'/tmp/wk{len(I)}.png')
            await b.close()
        from PIL import Image
        I=[Image.open(x).convert('RGB') for x in I]; s=Image.new('RGB',(W*len(I),H)); [s.paste(x,(W*i,0)) for i,x in enumerate(I)]; s.save(o,quality=85)
    finally: sv.kill()
asyncio.run(main())

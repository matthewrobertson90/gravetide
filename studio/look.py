import asyncio,json,sys,subprocess,os
from playwright.async_api import async_playwright
# look.py out.png W H cls biome danger times(ms,comma) : autoplay fight frames
o,W,H,c,bio,tier,ts=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],int(sys.argv[5]),int(sys.argv[6]),[int(x) for x in sys.argv[7].split(',')]
boss=len(sys.argv)>8 and sys.argv[8]
async def main():
    sv=subprocess.Popen(['python3','-m','http.server','8765','-d','/home/claude/gravetide'],stdout=-3,stderr=-3)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); cx=await b.new_context(viewport={'width':W,'height':H}); await cx.add_init_script("if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+json.dumps(open(f'/home/claude/studio/s_{c}.json').read().replace('"cls"','"gen":5,"cls"')))
            pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e.stack[:400])); await pg.goto('http://localhost:8765/index.html',wait_until='domcontentloaded'); await pg.wait_for_timeout(2500)
            await pg.evaluate(f"(()=>{{const n=ATLAS.filter(n=>n.bio=={bio}).sort((a,b)=>Math.abs(a.tier-{tier})-Math.abs(b.tier-{tier}))[0];const M=mapInfo(h,n.id,1,[]);{f'M.boss={boss};' if boss else ''}fight(M);{'C.waves=C.waves.slice(-1);C.wi=-1;for(const e of [...C.ents.values()]){C.put(e,0);C.ents.delete(e.id)}C.ev=[];C.queue=[];C.nextWave();F.start(C);' if boss else ''}auto=true}})()")
            t0=0
            for i,t in enumerate(ts): await pg.wait_for_timeout(t-t0); t0=t; await pg.screenshot(path=f'/tmp/lk{i}.png')
            await b.close()
        from PIL import Image
        I=[Image.open(f'/tmp/lk{i}.png') for i in range(len(ts))]; s=Image.new('RGB',(W*len(I),H)); [s.paste(x,(W*i,0)) for i,x in enumerate(I)]; s.save(o)
    finally: sv.kill()
asyncio.run(main())

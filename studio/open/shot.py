"""python3 studio/open/shot.py out.jpg WxH class tier step...   The open shore in a real browser, a picture after each step ('!' before a step takes none).
steps: js:code | go (set out) | walk (the first button of the walk panel) | tap:css | end | wait:ms | bot:n (n turns by the autopilot). PORT picks the port."""
import asyncio,json,sys,subprocess,os
from playwright.async_api import async_playwright
from PIL import Image
o,sz,cls,tier,*st=sys.argv[1:]; W,H=map(int,sz.split('x')); ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); PORT=os.environ.get('PORT','8791'); T=f'/tmp/os{PORT}_'
async def main():
    sv=subprocess.Popen(['python3','-m','http.server',PORT,'-d',ROOT],stdout=-3,stderr=-3); pics=[]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); cx=await b.new_context(viewport={'width':W,'height':H},has_touch=W<900)
            await cx.add_init_script("if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+json.dumps(open(f'{ROOT}/studio/s_{cls}.json').read().replace('"cls"','"gen":5,"cls"')))
            pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:700])); pg.on('console',lambda m:print('CON',m.text[:300]) if m.type=='error' and '404' not in m.text else None)
            await pg.goto(f'http://localhost:{PORT}/index.html',wait_until='domcontentloaded'); await pg.wait_for_function("document.getElementById('load').hidden",timeout=60000); await pg.wait_for_timeout(900)
            await pg.evaluate(f"(()=>{{let q=77;setRng&&setRng(()=>{{q=(q*16807)%2147483647;return q/2147483647}});if(typeof FRONT!=='undefined'&&!$('start').hidden)FRONT.play(DB.cur??0);h.st.maps=Math.max(h.st.maps,20);h.maxTier=Math.max(h.maxTier,{tier});if(h.gd)h.gd.off=1;h.opened&&delete h.opened;for(const n of ATLAS)if(!n.g&&n.tier<={tier})h.done[n.id]=n.tier;OPEN.state(h).t={tier};h.open.seen=1;delete h.news;shut();town('atlas')}})()")
            async def settle(ms=350):
                try: await pg.wait_for_function("typeof F==='undefined'||!F||$('fight').hidden||(!F.busy()&&!C?.ev.length&&!handRaf)",timeout=30000)
                except Exception: print('not idle')
                await pg.wait_for_timeout(ms)
            for s in st:
                q=s[0]=='!'; s=s.lstrip('!'); k,_,v=s.partition(':')
                if k=='js': r=await pg.evaluate(v); r is not None and print('->',json.dumps(r)[:900])
                elif k=='go': await pg.evaluate("uSetSail()"); await pg.wait_for_function("!$('fight').hidden",timeout=60000); await pg.wait_for_timeout(1500)
                elif k=='walk': await pg.click('#trip .tgo button:first-child',timeout=8000)
                elif k=='tap': await pg.click(v,timeout=8000)
                elif k=='end': await pg.click('#endt')
                elif k=='wait': await pg.wait_for_timeout(int(v))
                elif k=='bot':
                    await pg.evaluate(f"(()=>{{const t=C.turn+{int(v)};let g=0;while(!C.over&&C.turn<t&&g++<400){{if(C.offer)C.takeBoon(0);else C.autoStep()}};let q=0;while(!C.over&&!WORLD.quiet(C)&&q++<200)C.autoStep();F.speed=9;F.pull();hand()}})()")
                    await settle(200); await pg.evaluate("F.speed=1;hud();uLit();uCmd()")
                await settle()
                if not q: f=f'{T}{len(pics)}.png'; await pg.screenshot(path=f); pics.append(f)
            await b.close()
        if pics:
            n=min(len(pics),4); I=[Image.open(f).convert('RGB') for f in pics]; S=Image.new('RGB',(W*n+6*(n-1),(H+6)*((len(I)+n-1)//n)),'#f0f')
            for i,m in enumerate(I): S.paste(m,(i%n*(W+6),i//n*(H+6)))
            S.save(o,quality=86)
    finally: sv.kill()
asyncio.run(main())

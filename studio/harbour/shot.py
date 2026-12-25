import asyncio,json,sys,subprocess,random
from playwright.async_api import async_playwright
from PIL import Image
# shot.py out.png save WxH "js||wait_ms" ...   each step is run then shot; a step starting with ! runs without a shot
out,save,wh=sys.argv[1:4]; W,H=map(int,wh.split('x')); steps=sys.argv[4:]; port=int(__import__("os").environ.get("PORT",0)) or 8700+random.randrange(200)
ROOT=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))
async def main():
    sv=subprocess.Popen(['python3','-m','http.server',str(port),'-d',ROOT],stdout=-3,stderr=-3); I=[]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); cx=await b.new_context(viewport={'width':W,'height':H},has_touch=W<700,device_scale_factor=2 if "x2" in out else 1,reduced_motion='reduce' if '-r' in out else 'no-preference')
            await cx.add_init_script("if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+json.dumps(open(f'{ROOT}/studio/harbour/{save}.json').read().replace('"cls"','"gen":5,"cls"')))
            pg=await cx.new_page(); pg.on('pageerror',lambda e:print('PAGEERR',(e.stack or str(e))[:500])); pg.on('console',lambda m:print('CON',m.text[:300]) if m.type=='error' and '404' not in m.text else None)
            async def idx(r):
                t=open(ROOT+'/index.html').read()
                if 'items.js' not in t: t=t.replace('<script src="endgame_data.js">','<script src="items_data.js"></script><script src="endgame_data.js">').replace('<script src="art.js">','<script src="items.js"></script><script src="art.js">')
                await r.fulfill(body=t,content_type='text/html')
            await pg.route('**/index.html',idx)
            for _ in range(20):
                try: await pg.goto(f'http://localhost:{port}/index.html',wait_until='domcontentloaded'); break
                except Exception: await pg.wait_for_timeout(200)
            await pg.wait_for_function("document.getElementById('load').hidden",timeout=40000); await pg.wait_for_timeout(700)
            for i,s in enumerate(steps):
                js,_,w=s.partition('@@'); quiet=js.startswith('!'); js=js.lstrip('!')
                if js: 
                    r=await pg.evaluate(js)
                    if isinstance(r,(str,int,float,list,dict)): print('->',json.dumps(r)[:1500])
                await pg.wait_for_timeout(int(w or 700))
                if not quiet: f=f'/tmp/hb/_{port}_{i}.png'; await pg.screenshot(path=f); I.append(f)
            await b.close()
        if I:
            n=min(len(I),4 if W<700 else 2); _s=2 if "x2" in out else 1
            W2,H2=W*_s,H*_s
            S=Image.new("RGB",(W2*n+6*(n-1),(H2+6)*((len(I)+n-1)//n)),'#f0f')
            for i,f in enumerate(I): S.paste(Image.open(f).convert('RGB'),(i%n*(W2+6),i//n*(H2+6)))
            S.save(out)
    finally: sv.kill()
asyncio.run(main())

"""python3 studio/board/shot.py out.png WxH fight class merc step...   steps: js:code | card:i | sq:y,c | end | wait:ms | ok (close lessons) | sheet (no fight). A leading ! takes no picture"""
import asyncio,sys,subprocess,os
from playwright.async_api import async_playwright
o,sz,f,cls,m,*st=sys.argv[1:];W,H=map(int,sz.split('x'));PORT=os.environ.get('PORT','7201');D=os.path.dirname(os.path.abspath(__file__))
async def main():
    sv=subprocess.Popen(['python3','-m','http.server',PORT,'-d',D],stdout=-3,stderr=-3);pics=[]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox']);cx=await b.new_context(viewport={'width':W,'height':H},has_touch=W<900,device_scale_factor=float(os.environ.get('DPR','1')));pg=await cx.new_page()
            pg.on('pageerror',lambda e:print('ERR',e.stack[:600]));pg.on('console',lambda c:print('CON',c.text) if c.type=='error' else None)
            await pg.goto(f'http://localhost:{PORT}/index.html');await pg.wait_for_timeout(700)
            if f!='x':
                await pg.evaluate(f"()=>{{BRD.R='{m}'=='-'?BR.runBuild('{cls}',{os.environ.get('SEED','1234')}):BR.run('{cls}','{m}',{os.environ.get('SEED','1234')});BRD.R.at={f};BRD.fight()}}");await pg.wait_for_timeout(700)
            tap=(lambda x,y:pg.touchscreen.tap(x,y)) if W<900 else (lambda x,y:pg.mouse.click(x,y))
            async def idle():
                try:await pg.wait_for_function('!BRD.busy',timeout=20000)
                except Exception:print('stuck busy')
                await pg.wait_for_timeout(350)
            for s in ['shot']+st:
                q=s[0]=='!';s=s.lstrip('!');k,_,v=s.partition(':')
                if k=='js':
                    r=await pg.evaluate(v)
                    if r is not None:print(r)
                elif k=='card':
                    r=await pg.evaluate(f"()=>{{const c=[...document.querySelectorAll('.card')].find(c=>c.dataset.u==BRD.S.hand[{v}].u).getBoundingClientRect();return [c.x+c.width/3,c.y+c.height/3]}}");await tap(*r)
                elif k=='sq':r=await pg.evaluate(f"BRD.at({v})");await tap(*r)
                elif k=='end':await pg.click('#endt')
                elif k=='wait':await pg.wait_for_timeout(int(v))
                elif k=='ok':
                    while await pg.locator('#info [data-a=ok]').count():await pg.click('#info [data-a=ok]');await pg.wait_for_timeout(60)
                if k!='wait':await idle()
                if not q:await pg.screenshot(path=f'/tmp/idea/s{PORT}_{len(pics)}.png');pics.append(f'/tmp/idea/s{PORT}_{len(pics)}.png')
            await b.close()
        from PIL import Image
        I=[Image.open(x).convert('RGB') for x in pics];w,h=I[0].size;per=min(len(I),5 if W<500 else 2);s=Image.new('RGB',(w*per,h*-(-len(I)//per)));[s.paste(x,(w*(i%per),h*(i//per))) for i,x in enumerate(I)];s.save(o)
    finally:sv.kill()
asyncio.run(main())

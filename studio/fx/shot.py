"""shot.py out.png W H scenario... : steps the real game with a fixed clock and tiles the moments asked for.
scenario = bio:skill:t1,t2[:level] ; builds one contact sheet. env NEW=1 tests battle.new.js"""
import asyncio,sys,os,io,json,threading,http.server,functools
from playwright.async_api import async_playwright
from PIL import Image
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/studio/fx/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
JS=open('/home/claude/studio/fx/scene.js').read()
SEEN=set()
async def main():
    out,W,Hh=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fullp=os.environ.get('FULL'); tiles=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--js-flags=--max-old-space-size=700'])
        try:
            cx=await b.new_context(viewport={'width':W,'height':Hh},device_scale_factor=float(os.environ.get('DPR','1.5'))); pg=await cx.new_page(); await pg.add_init_script('globalThis.FXQ=%s;'%os.environ.get('Q','4')); pg.on('pageerror',lambda e:(e.stack or '')[:200] in SEEN or SEEN.add((e.stack or '')[:200]) or 'uCoach' in (e.stack or '') or print('ERR',(e.stack or str(e))[:900])); pg.on('console',lambda m:print('LOG',m.text[:900]) if m.type in('warning','error') and '404' not in m.text and 'GPU stall' not in m.text else None)
            await pg.route('**/fonts.g*/**',lambda r:r.abort())
            if os.environ.get('NEW','1')=='1': await pg.route('**/battle.js*',lambda r:r.fulfill(path='/home/claude/studio/fx/battle.new.js',content_type='text/javascript'))
            await pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='load',timeout=90000); await pg.evaluate(JS); await pg.add_style_tag(content='#fld>*:not(canvas):not(#say),[id*=coach]{display:none!important}'); await pg.evaluate('DB.coach=65535')
            for s in sys.argv[4:]:
                a=s.split(':'); bio,act=int(a[0]),a[1]; ts=[float(x) for x in a[2].split(',')]; await pg.evaluate('([b,k,o])=>T.set(b,k,o)',[bio,act,a[3] if len(a)>3 else ''])
                prev=0; await pg.wait_for_timeout(int(os.environ.get('HOLD','0')))
                for t in ts:
                    await pg.evaluate('d=>T.go(d)',t-prev); prev=t
                    el=pg if fullp else pg.locator('#fld'); im=Image.open(io.BytesIO(await el.screenshot(timeout=120000))).convert('RGB'); tiles.append(im)
            print(await pg.evaluate('window.REAL?JSON.stringify(REAL):0')); print(await pg.evaluate("[F.g?'gl':'flat',F.Q,F.g&&F.g.hdr,F.g&&F.g.qn,F.FX.P.length]"))
        finally: await b.close()
    n=len(tiles); w,h=tiles[0].size; c=int(os.environ.get('COLS',min(n,4))); r=-(-n//c); o=Image.new('RGB',(w*c,h*r)); [o.paste(t,(i%c*w,i//c*h)) for i,t in enumerate(tiles)]; k=min(1,1900/o.width,1900/o.height); o.resize((int(o.width*k),int(o.height*k)),Image.LANCZOS).save(out)
asyncio.run(main())

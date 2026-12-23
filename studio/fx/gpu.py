import asyncio,threading,http.server,functools,sys
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/studio/fx/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
JS=open('/home/claude/studio/fx/scene.js').read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for r in range(2):
          for f in ('bak/old.js','battle.new.js'):
            cx=await b.new_context(viewport={'width':390,'height':780},device_scale_factor=2); pg=await cx.new_page(); await pg.add_init_script('globalThis.FXQ=2'); await pg.route('**/battle.js*',(lambda f: lambda q: q.fulfill(path='/home/claude/studio/fx/'+str(f),content_type='text/javascript'))(f)); await pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='load'); await pg.evaluate(JS); await pg.evaluate('T.set(4,"none","")')
            print(f,await pg.evaluate("""()=>{ const g=F.g.g,px=new Uint8Array(4); const m=[]; for(let i=0;i<14;i++){ const t0=performance.now(); F.step(1/60); g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px); m.push(performance.now()-t0);} m.sort((a,b)=>a-b); return F.V.size+' mons  median '+m[7].toFixed(0)+' min '+m[0].toFixed(0); }""")); await cx.close()
        await b.close()
asyncio.run(main())

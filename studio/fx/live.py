"""real frame loop: adaptive quality, reduced motion, resize, context loss, leaving and re-entering"""
import asyncio,threading,http.server,functools
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/studio/fx/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            for rm in ('no-preference','reduce'):
                cx=await b.new_context(viewport={'width':390,'height':780},has_touch=True,reduced_motion=rm); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',(e.stack or '')[:500])); pg.on('console',lambda m:print('LOG',m.text[:200]) if 'GRAVETIDE' in m.text or 'GL_' in m.text else None)
                await pg.route('**/battle.js*',lambda r:r.fulfill(path='/home/claude/studio/fx/battle.new.js',content_type='text/javascript')); await pg.route('https://**',lambda r:r.abort()); await pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='load')
                go="(()=>{h=h||newHero('reaver');h.lvl=20;DB.heroes=[h];DB.seen=1;$('start').hidden=true;$('ov').hidden=true;P0=power(h);fight(mapInfo(h,'m4',1,[]));auto=true})()"
                await pg.evaluate(go); await pg.wait_for_timeout(9000); st="[F.g?'gl':'flat',F.Q,F.ft|0,C&&C.turn,C&&C.kills]"; print(rm,await pg.evaluate(st)); await pg.screenshot(path=f'raw/live_{rm}.png')
                await pg.set_viewport_size({'width':700,'height':500}); await pg.wait_for_timeout(1500); print('resized',await pg.evaluate(st))
                await pg.evaluate("window._x=F.g.g.getExtension('WEBGL_lose_context');_x.loseContext()"); await pg.wait_for_timeout(1500); print('lost',await pg.evaluate(st)); await pg.evaluate("_x.restoreContext()"); await pg.wait_for_timeout(3000); print('restored',await pg.evaluate(st))
                await pg.evaluate("C.over='lost';F.q=[];C.ev=[];F.stop();C=null"); await pg.evaluate(go); await pg.wait_for_timeout(2500); print('again',await pg.evaluate(st)); await cx.close()
        finally: await b.close()
asyncio.run(main())

import asyncio,threading,http.server,functools,sys
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/studio/fx/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for W,Hh in ((390,780),(360,640),(1280,800)):
            cx=await b.new_context(viewport={'width':W,'height':Hh}); pg=await cx.new_page(); await pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='load')
            await pg.evaluate("(()=>{h=newHero('storm');DB.heroes=[h];DB.seen=1;$('start').hidden=true;$('ov').hidden=true;P0=power(h);fight(mapInfo(h,'m4',1,[]))})()"); await pg.wait_for_timeout(1500)
            print(W,Hh,await pg.evaluate("JSON.stringify({H:F.H,W:F.W,geo:[F.geo.top,F.geo.bot,F.geo.cw],fld:$('fld').getBoundingClientRect(),hand:$('hand').getBoundingClientRect(),say:getComputedStyle($('say')).cssText.length,saytop:getComputedStyle($('say')).top})")); await cx.close()
        await b.close()
asyncio.run(main())

# real clock: named rivals arriving through the engine
import asyncio,threading,http.server,functools
from playwright.async_api import async_playwright
from PIL import Image
import io
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/studio/fx/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
    T=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for who in ('r_twins','r_magistrate','r_boy'):
            cx=await b.new_context(viewport={'width':390,'height':780}); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',(e.stack or '')[:400])); await pg.add_init_script('globalThis.FXQ=1'); await pg.route('**/battle.js*',lambda r:r.fulfill(path='/home/claude/studio/fx/battle.new.js',content_type='text/javascript')); await pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='load')
            await pg.evaluate("w=>{h=newHero('pyre');h.lvl=40;DB.heroes=[h];DB.seen=1;DB.coach=65535;$('start').hidden=true;$('ov').hidden=true;P0=power(h);fight(mapInfo(h,ATLAS.find(a=>a.tier>=6).id,1,[]));for(const e of [...C.ents.values()]){C.put(e,0);C.ents.delete(e.id)}C.queue=[];C.ev=[];C.life=1e9;C.waves[C.wi].who=w;C.emit({t:'wave',k:'rival',i:C.wi,n:5});EG.spawnRival(C,w);F.start(C)}",who)
            for t in (2500,900,900,1500): await pg.wait_for_timeout(t); T.append(Image.open(io.BytesIO(await pg.locator('#fld').screenshot())).convert('RGB'))
            print(who,await pg.evaluate("[F.V.size,F.dol.k,[...F.V.values()].map(v=>v.ty+v.in.toFixed(1))].join()")); await cx.close()
        await b.close()
    w,h=T[0].size; o=Image.new('RGB',(w*6,h*2)); [o.paste(t,(i%6*w,i//6*h)) for i,t in enumerate(T)]; o.resize((o.width*3//4,o.height*3//4)).save('/tmp/v5.png')
asyncio.run(main())

import asyncio,threading,http.server,functools
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/studio/fx/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
JS=open('/home/claude/studio/fx/scene.js').read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for W,Hh in ((390,780),(360,640),(1280,800)):
            cx=await b.new_context(viewport={'width':W,'height':Hh}); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e.message)); await pg.route('**/battle.js*',lambda r:r.fulfill(path='/home/claude/studio/fx/battle.new.js',content_type='text/javascript')); await pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='load'); await pg.evaluate(JS); await pg.evaluate('T.set(4,"none","")')
            print(W,Hh,await pg.evaluate("""()=>{ const out=[]; for(const front of [0,1,2,3,4]){ let y=0; for(const v of F.V.values()){ v.y=v.Y=Math.min(v.y,front); if(!y++) v.y=v.Y=front; } F.skip=1; for(let i=0;i<150;i++)F.step(1/60); let bad=0,off=0,rb=0; for(let r=0;r<5;r++)for(let c=0;c<6;c++){ const p=F.at(r,c),q=F.cellAt(p.x,p.y-p.s*.25); if(!q||q[0]!==r||q[1]!==c)bad++; if(F.rowAt(p.y)!==r+1)rb++; if(r<=front+1&&(p.y>F.H||p.x<0||p.x>F.W))off++; } out.push('front '+front+' k '+F.dol.k.toFixed(2)+' dy '+F.dol.dy.toFixed(0)+' badcell '+bad+' badrow '+rb+' off '+off+' frontY '+(F.at(front,2).y/F.H).toFixed(2)); } return out.join('\\n'); }""")); await cx.close()
        await b.close()
asyncio.run(main())

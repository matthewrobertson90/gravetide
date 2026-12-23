"""side by side: our renderer's sprite (top) vs the source shrunk to the same size (bottom), over one frozen field"""
import asyncio,io,threading,http.server,functools,json
from playwright.async_api import async_playwright
from PIL import Image
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/gravetide')); threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            cx=await b.new_context(viewport={'width':390,'height':780},device_scale_factor=2); pg=await cx.new_page(); await pg.add_init_script('globalThis.FXQ=4'); await pg.route('**/fonts.g*/**',lambda r:r.abort()); await pg.route('**/battle.js*',lambda r:r.fulfill(path='battle.new.js',content_type='text/javascript')); await pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='load'); await pg.evaluate(open('scene.js').read()); rows=[]
            for bio in (1,3,4):
                await pg.evaluate("b=>T.set(b,'idle','')",bio); await pg.evaluate("T.go(.1)"); im=Image.open(io.BytesIO(await pg.locator('#fld').screenshot())).convert('RGB'); vs=await pg.evaluate("[...F.V.values()].filter(v=>v.r==0).sort((a,b)=>b.Y-a.Y).slice(0,6).map(v=>{const o=F.place(v);return [v.ty,o.p.x,o.y,o.S*1.06,v.id%2]})"); row=Image.new('RGB',(6*260,520))
                for i,(ty,x,y,S,fl) in enumerate(vs):
                    bx=(int(x*2-130),int(y*2-215)); row.paste(im.crop((bx[0],bx[1],bx[0]+260,bx[1]+260)),(i*260,0)); s=Image.open(f'/home/claude/gravetide/assets/mon/{ty}.webp').convert('RGBA').resize((int(S*2),)*2,Image.LANCZOS); s=s.transpose(Image.FLIP_LEFT_RIGHT) if fl else s; q=Image.new('RGBA',(260,260),(44,40,42,255)); q.alpha_composite(s,(max(0,130-int(S)),max(0,int(215-S*2*.94)))) ; row.paste(q.convert('RGB'),(i*260,260))
                rows.append(row)
        finally: await b.close()
    o=Image.new('RGB',(1560,1560)); [o.paste(r,(0,i*520)) for i,r in enumerate(rows)]; o.save('raw/cmp.png')
asyncio.run(main())

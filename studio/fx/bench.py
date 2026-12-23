import asyncio,threading,http.server,functools
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/studio/fx/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); cx=await b.new_context(viewport={'width':390,'height':780}); pg=await cx.new_page()
        src=open('/home/claude/studio/fx/battle.new.js').read().replace('return { num, calm, Field };','globalThis.Rig_=Rig;globalThis.Body_=Body; return { num, calm, Field };'); await pg.route('**/battle.js*',lambda r:r.fulfill(body=src,content_type='text/javascript')); await pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='load')
        print(await pg.evaluate("""async()=>{ const o=[]; for(const [t,big] of [['husk',0],['brute',0],['b_tide',1],['b_moth',1]]){ const im=await ART.want('mon/'+t); const r=Rig_.of(t); r.bake(im,0,big); const t0=performance.now(); let q; for(let i=0;i<5;i++) q=r.bake(im,0,big); o.push(t+' '+((performance.now()-t0)/5).toFixed(1)+'ms verts '+q.buf.byteLength/24+' tris '+q.ix.length/3); }
         const v={ph:1}, bs=Array.from({length:30},()=>new Body_(Rig_.of('husk'),v)), a=new Float32Array(400), E={spd:.8,ax:0,lean:0,chg:0,stg:0,calm:0}; let t0=performance.now(); for(let f=0;f<600;f++) for(const b of bs){ b.run(1/60,v,E); b.write(a,48,0); } o.push('30 bodies per frame '+((performance.now()-t0)/600).toFixed(3)+'ms'); return o.join('\\n'); }""")); await b.close()
asyncio.run(main())

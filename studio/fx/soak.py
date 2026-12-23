"""plays whole maps on autopilot in WebGL and in flat mode, watching for errors; prints cost of the script side"""
import asyncio,sys,threading,http.server,functools
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/studio/fx/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            cx=await b.new_context(viewport={'width':390,'height':780}); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',(e.stack or '')[:600])); pg.on('console',lambda m:print('LOG',m.text[:300]) if m.type in('warning','error') and '404' not in m.text and 'GPU stall' not in m.text and 'ERR_' not in m.text else None)
            await pg.add_init_script('globalThis.FXQ=0'); await pg.route('**/battle.js*',lambda r:r.fulfill(path='/home/claude/studio/fx/battle.new.js',content_type='text/javascript')); await pg.route('https://**',lambda r:r.abort()); await pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='load')
            for cls in (sys.argv[1:] or ['pyre','storm','reaver','stalker','binder']):
                print(cls,await pg.evaluate("""async cls=>{ h=newHero(cls); h.lvl=45; h.skills.main.s=['','','','']; for(const s in h.gear) if(h.gear[s]) h.gear[s]=makeItem(80,2,{b:h.gear[s].b}); DB.heroes=[h]; DB.seen=1; $('start').hidden=true; const n=ATLAS.filter(a=>a.tier===4)[Math.random()*3|0]; P0=power(h);fight(mapInfo(h,n.id,2,[12,13])); auto=true; F.stop(); for(let i=0;i<900&&!F.g&&!F.dead2d;i++){F.boot(); await new Promise(r=>setTimeout(r,20));} F.Q=4; F.skip=1; let t=0,k=0,mx=0,pq=0,qm=0; const t0=performance.now();
                  while(!C.over&&k<30000){ const a=performance.now(); if(!F.busy()&&!C.ev.length){ if(C.offer) C.takeBoon(0); $('boons').hidden=true; C.autoStep(); } F.pull(); F.step(1/60); const d=performance.now()-a; t+=d; k++; mx=Math.max(mx,d); const q=F.g?F.g.L.reduce((a,b)=>a+b.n,0):0; qm=Math.max(qm,q); pq+=q; if(k%240===0){ F.skip=0; F.step(1/60); F.skip=1; await new Promise(r=>setTimeout(r)); } }
                  const r=[F.g?'gl':'flat','frames',k,'avg ms',(t/k).toFixed(2),'max',mx.toFixed(1),'quads avg',(pq/k)|0,'max',qm,C.over,C.turn,C.kills]; C.over='lost'; F.q=[]; C=null; return r.join(' '); }""",cls))
        finally: await b.close()
asyncio.run(main())

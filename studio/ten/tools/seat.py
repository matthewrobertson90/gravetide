"""A seat at the real game for a player who only sees the screen and touches it.
python3 studio/ten/tools/seat.py serve PORT save.json [690x735]    keep this running (in the background). save.json is what the browser holds under gravetide.save.v10; "-" for a brand new player
python3 studio/ten/tools/seat.py PORT tap X Y | drag X1 Y1 X2 Y2 | wait MS | look | back | save FILE | js CODE(for testers, not for players)
Several steps in one go: separate them with a comma:  PORT tap 300 600 , wait 800 , tap 345 700
Each call answers with the picture it took: /tmp/seat_PORT.jpg (always the newest) and says what was under the finger."""
import asyncio,json,sys,os,subprocess,urllib.request
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
if sys.argv[1]!='serve':
    r=urllib.request.urlopen(urllib.request.Request(f'http://localhost:{sys.argv[1]}/',data=json.dumps(sys.argv[2:]).encode()),timeout=280); print(r.read().decode()); sys.exit()
from playwright.async_api import async_playwright
PORT=int(sys.argv[2]); SAVE=sys.argv[3]; W,H=map(int,(sys.argv[4] if len(sys.argv)>4 else '690x735').split('x')); errs=[]
async def main():
    sv=subprocess.Popen(['python3','-c',"import http.server as H,functools,sys\nclass Q(H.SimpleHTTPRequestHandler):\n def end_headers(s): s.send_header('Cache-Control','no-store'); super().end_headers()\nH.ThreadingHTTPServer(('',int(sys.argv[1])),functools.partial(Q,directory=sys.argv[2])).serve_forever()",str(PORT+1000),ROOT],stdout=-3,stderr=-3); p=await async_playwright().start()
    b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); cx=await b.new_context(viewport={'width':W,'height':H},has_touch=True)
    if SAVE!='-': await cx.add_init_script("if(!localStorage['gravetide.save.v10'])localStorage['gravetide.save.v10']="+json.dumps(open(SAVE).read()))
    await cx.add_init_script("localStorage['gravetide.emu']='{}'")
    pg=await cx.new_page(); pg.on('pageerror',lambda e:errs.append((e.stack or str(e))[:500]))
    for _ in range(40):
        try: await pg.goto(f'http://localhost:{PORT+1000}/index.html',wait_until='domcontentloaded'); break
        except Exception: await asyncio.sleep(.2)
    await pg.wait_for_function("document.getElementById('load').hidden",timeout=90000); await pg.wait_for_timeout(900)
    async def settle():
        try: await pg.wait_for_function("typeof F==='undefined'||!F||$('fight').hidden||F.pin||(!F.busy()&&!(C?.S?.ev?.length))",timeout=15000)
        except Exception: pass
        await pg.wait_for_timeout(450)
    async def run(a):
        out=[]; steps=[[]]
        for x in a: steps.append([]) if x==',' else steps[-1].append(x)
        for s in steps:
            if not s: continue
            k,v=s[0],s[1:]
            try:
                if k=='tap':
                    x,y=float(v[0]),float(v[1]); out.append(await pg.evaluate("([x,y])=>{const e=document.elementFromPoint(x,y);const b=e?.closest('button,[data-a]');return b?'touched: '+(b.innerText||b.getAttribute('aria-label')||b.className||'').replace(/\\s+/g,' ').slice(0,80):e?.tagName==='CANVAS'?'touched the ground':'touched nothing that is a button'}",[x,y])); await pg.touchscreen.tap(x,y)
                elif k=='drag':
                    a4=list(map(float,v[:4])); cd=await cx.new_cdp_session(pg); pt=lambda q: [{'x':a4[0]+(a4[2]-a4[0])*q,'y':a4[1]+(a4[3]-a4[1])*q}]; await cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':pt(0)})  # a finger, as on the phone: a mouse does not scroll a list
                    for i in range(1,13): await cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':pt(i/12)}); await pg.wait_for_timeout(25)
                    await cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await cd.detach()
                elif k=='wait': await pg.wait_for_timeout(int(v[0]))
                elif k=='back': await pg.go_back()
                elif k=='reload': await pg.reload(wait_until='domcontentloaded'); await pg.wait_for_function("document.getElementById('load').hidden",timeout=90000)
                elif k=='js': out.append(json.dumps(await pg.evaluate(' '.join(v)))[:3000])
                elif k=='save': open(v[0],'w').write(await pg.evaluate("localStorage['gravetide.save.v10']")); out.append('saved')
            except Exception as e: out.append('ERR '+str(e)[:300])
            if k!='wait': await settle()
        await pg.screenshot(path=f'/tmp/seat_{PORT}.jpg',type='jpeg',quality=80); 
        if errs: out.append('PAGE ERRORS (for the maker): '+' | '.join(errs)); errs.clear()
        return '\n'.join(out+[f'picture: /tmp/seat_{PORT}.jpg'])
    async def on(r,w):
        try:
            n=0
            while (l:=await r.readline()).strip():
                if l.lower().startswith(b'content-length'): n=int(l.split(b':')[1])
            t=(await run(json.loads(await r.readexactly(n)))).encode()
            w.write(b'HTTP/1.0 200 OK\r\nContent-Length: '+str(len(t)).encode()+b'\r\n\r\n'+t); await w.drain()
        finally: w.close()
    s=await asyncio.start_server(on,'127.0.0.1',PORT); print('ready',flush=True); await s.serve_forever()
asyncio.run(main())

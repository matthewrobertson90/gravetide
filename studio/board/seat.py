"""python3 studio/board/seat.py PORT WxH : a seat at the prototype for a playtester. Then, with curl:
 curl 'localhost:PORT/tap?x=100&y=200'   curl 'localhost:PORT/drag?x=..&y=..&x2=..&y2=..'   curl 'localhost:PORT/look'  (each waits for the game, saves /tmp/seat_PORT.png and says if anything broke)   curl 'localhost:PORT/quit'"""
import asyncio,sys,os,subprocess
from urllib.parse import urlparse,parse_qs
from playwright.async_api import async_playwright
PORT=int(sys.argv[1]);W,H=map(int,sys.argv[2].split('x'));D=os.path.dirname(os.path.abspath(__file__))
async def main():
    sv=subprocess.Popen(['python3','-m','http.server',str(PORT+1000),'-d',D],stdout=-3,stderr=-3);errs=[];stop=asyncio.Event()
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']);cx=await b.new_context(viewport={'width':W,'height':H},has_touch=W<900);pg=await cx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:300]));await pg.goto(f'http://localhost:{PORT+1000}/index.html');await pg.wait_for_timeout(900)
        async def h(r,w):
            u=urlparse((await r.readline()).decode().split(' ')[1]);q={k:float(v[0]) for k,v in parse_qs(u.query).items()};m='ok'
            try:
                if u.path=='/tap':
                    await (pg.touchscreen.tap(q['x'],q['y']) if W<900 else pg.mouse.click(q['x'],q['y']))
                elif u.path=='/drag':
                    await pg.mouse.move(q['x'],q['y']);await pg.mouse.down();await pg.mouse.move((q['x']+q['x2'])/2,(q['y']+q['y2'])/2,steps=4);await pg.mouse.move(q['x2'],q['y2'],steps=5);await pg.wait_for_timeout(100);await pg.mouse.up()
                elif u.path=='/quit':stop.set()
                await pg.wait_for_timeout(150)
                try:await pg.wait_for_function('!BRD.busy',timeout=25000)
                except Exception:m='still busy after 25s'
                await pg.wait_for_timeout(450);await pg.screenshot(path=f'/tmp/seat_{PORT}.png')
            except Exception as e:m='failed: '+str(e)[:200]
            if errs:m+=' SCRIPT ERRORS: '+' | '.join(errs);errs.clear()
            w.write(('HTTP/1.0 200 OK\r\n\r\n'+m+'\n').encode());await w.drain();w.close()
        s=await asyncio.start_server(h,'127.0.0.1',PORT);await stop.wait();s.close();await b.close()
    sv.kill()
asyncio.run(main())

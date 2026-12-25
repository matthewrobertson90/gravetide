# pictures of the encyclopaedia: python3 studio/wiki/shot.py outdir 390x844,690x735 home,list-unique "hash|js to run" ...   Prints every console message and anything that scrolls sideways. Port 7101
import asyncio, sys, subprocess, os
from playwright.async_api import async_playwright
out, sizes, steps = sys.argv[1], sys.argv[2].split(','), sys.argv[3:]; full = 'full' in os.environ; os.makedirs(out, exist_ok=True)
async def main():
    sv = subprocess.Popen(['python3', '-m', 'http.server', '7101', '-d', os.environ.get('SITE', '/tmp/wiki/site')], stdout=-3, stderr=-3)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=['--no-sandbox'])
            for s in sizes:
                w, h = map(int, s.split('x')); cx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 1000, device_scale_factor=float(os.environ.get('DPR', 1))); pg = await cx.new_page()
                pg.on('pageerror', lambda e: print('PAGEERR', (e.stack or str(e))[:500])); pg.on('console', lambda m: print('CON', m.type, m.text[:200])); pg.on('requestfailed', lambda r: print('FAILED', r.url)); pg.on('response', lambda r: r.status > 399 and print(r.status, r.url))
                for _ in range(20):
                    try: await pg.goto('http://localhost:7101/index.html'); break
                    except Exception: await pg.wait_for_timeout(200)
                await pg.wait_for_selector('.hero0')
                for i, st in enumerate(steps):
                    ha, _, js = st.partition('|'); await pg.evaluate("h=>{location.hash=h}", ha); await pg.wait_for_timeout(700)
                    if js: r = await pg.evaluate(js); r is not None and print(ha, '->', r); await pg.wait_for_timeout(500)
                    o = await pg.evaluate("document.documentElement.scrollWidth-innerWidth"); 
                    if o > 0: print('SIDEWAYS', s, ha, o)
                    await pg.screenshot(path=f'{out}/{i:02d}_{ha[:24]}_{w}.png', full_page=full)
            await b.close()
    finally: sv.kill()
asyncio.run(main())

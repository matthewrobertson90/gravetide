"""python3 studio/fight/play.py out.jpg WxH class tier biome step step ...   Drive a fight by touch and take a picture after each step.
steps: sq:y,c tap a square | card:i tap card i (order on screen) | cmd:text tap a button by its words | end | wait:ms | js:code | shot (steps starting with ! take no picture)"""
import asyncio,json,sys,subprocess
from playwright.async_api import async_playwright
o,sz,cls,tier,bio,*st=sys.argv[1:]; W,H=map(int,sz.split('x'))
ROOT=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))); PORT=__import__('os').environ.get('PORT','8767'); T=f'/tmp/pl{PORT}_'
AIM=__import__('os').environ.get('AIM',''); START=f"const c=EG.aimChart(h,n.id,{tier},'{AIM}');h.charts=[c];fight(EG.launch(h,{{chart:c,lures:[]}}));" if AIM else 'fight(mapInfo(h,n.id,0,[]));'  # AIM=strip, run or hold: a chart that asks for that
async def main():
    sv=subprocess.Popen(['python3','-m','http.server',PORT,'-d',ROOT],stdout=-3,stderr=-3); pics=[]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); cx=await b.new_context(viewport={'width':W,'height':H},has_touch=W<700); await cx.add_init_script("if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+json.dumps(open(f'{ROOT}/studio/s_{cls}.json').read().replace('"cls"','"gen":5,"cls"')))
            pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e.stack[:500])); await pg.goto('http://localhost:'+PORT+'/index.html',wait_until='domcontentloaded'); await pg.wait_for_timeout(2500)
            await pg.evaluate(f"(()=>{{let q=(+'{tier}')*77+5;setRng&&setRng(()=>{{q=(q*16807)%2147483647;return q/2147483647}});const n=ATLAS.filter(n=>n.bio=={bio}).sort((a,b)=>Math.abs(a.tier-{tier})-Math.abs(b.tier-{tier}))[0];{START}auto=false}})()")
            idle="!F.busy()&&!C.ev.length&&!handRaf"
            async def settle():
                try: await pg.wait_for_function(idle,timeout=25000)
                except Exception: print('not idle')
                await pg.wait_for_timeout(450)
            tap=(lambda x,y: pg.touchscreen.tap(x,y)) if W<700 else (lambda x,y: pg.mouse.click(x,y))
            await settle()
            for s in ['shot']+st:
                q=s[0]=='!'; s=s.lstrip('!'); k,_,v=s.partition(':')
                if k=='sq':
                    y,c=v.split(','); r=await pg.evaluate(f"(()=>{{const p=F.at({y},{c}),r=$('cv').getBoundingClientRect();return [r.x+p.x,r.y+p.y-2]}})()"); await tap(*r)
                elif k=='card':
                    r=await pg.evaluate(f"(()=>{{const L=[...new Set(uFront)].sort((a,b)=>U_CS.get(String(C.hand[a].u)).tx-U_CS.get(String(C.hand[b].u)).tx),b=U_CS.get(String(C.hand[L[{v}]].u)).el.getBoundingClientRect();return [b.x+b.width*.3,b.y+b.height*.6]}})()"); await tap(*r)
                elif k=='cmd': await pg.click(f"#cmd button:has-text('{v}')",timeout=15000)
                elif k=='end': await pg.click('#endt')
                elif k=='wait': await pg.wait_for_timeout(int(v))
                elif k=='js': print(await pg.evaluate(v))
                await settle()
                if not q: await pg.screenshot(path=f'{T}{len(pics)}.png'); pics.append(f'{T}{len(pics)}.png')
            await b.close()
        from PIL import Image
        I=[Image.open(x).convert('RGB') for x in pics]; n=len(I); per=min(n,5 if W<700 else 2); s=Image.new('RGB',(W*per,H*((n+per-1)//per))); [s.paste(x,(W*(i%per),H*(i//per))) for i,x in enumerate(I)]; s.save(o,quality=86)
    finally: sv.kill()
asyncio.run(main())

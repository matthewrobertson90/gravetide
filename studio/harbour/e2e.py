# real taps from the first map: play cards by tapping, meet each hint, prompt and shop as a player would
import asyncio,json,sys,subprocess,time
from playwright.async_api import async_playwright
which=sys.argv[1]; save=sys.argv[2]; port=9100+hash(which)%300; W,H=390,780
async def main():
    sv=subprocess.Popen(['python3','-m','http.server',str(port),'-d','/home/claude/gravetide'],stdout=-3,stderr=-3); errs=[]; n=[0]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); cx=await b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True)
            await cx.add_init_script("if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+json.dumps(open(f'/home/claude/studio/harbour/{save}.json').read().replace('"cls"','"gen":5,"cls"')))
            pg=await cx.new_page(); pg.on('pageerror',lambda e:(errs.append((e.stack or str(e))[:300]),print('ERR',(e.stack or str(e))[:300]))); pg.on('console',lambda m:print('CON',m.text[:300]) if m.type=='error' and '404' not in m.text and 'Failed to load' not in m.text else None)
            await pg.wait_for_timeout(500); await pg.goto(f'http://localhost:{port}/index.html'); await pg.wait_for_function("document.getElementById('load').hidden",timeout=60000); await pg.wait_for_timeout(1500)
            ev=pg.evaluate
            await ev("(()=>{const P=Field.prototype,o=P.draw;let a=0,n=0;P.draw=function(d,r){a+=d;if(++n%6)return;const x=a;a=0;return o.call(this,x,x)};DB.spd=3})()")
            async def shot(k): await pg.screenshot(path=f'/tmp/hb/e_{which}_{k}.png')
            async def tap(sel,i=0,w=500):
                l=pg.locator(sel).nth(i); 
                try: await l.tap(timeout=6000)
                except Exception as e: print('NO TAP',sel,str(e).split('\n')[0][:160]); await shot('fail'); return False
                await pg.wait_for_timeout(w); return True
            async def fight(limit=150,stop=None,fog=None,god=False):
                """tap cards and End turn until the map is over; returns why it stopped"""
                t0=time.time(); seen=set()
                while time.time()-t0<limit:
                    s=await ev("""(()=>{if(!C)return {over:1};const f=!document.getElementById('fight').hidden;const ov=!document.getElementById('ov').hidden;const i=[...document.querySelectorAll('#hand .card')].filter(e=>!e.classList.contains('x')&&!e.classList.contains('under'));const c=i[0]?.getBoundingClientRect();return {over:!f,ov:ov&&!C.over,fog:!!(document.getElementById('fogq')&&!document.getElementById('fogq').hidden),boon:!!C.offer&&!document.getElementById('boons').hidden,busy:!!C.over||F.busy()||C.ev.length>0,card:c?[c.left+c.width/2,c.top+c.height/2,i[0].dataset.u]:null,turn:C.turn}})()""")
                    if god: await ev("if(C&&!C.over){C.life=C.D.life;C.portals=3}")
                    if s.get('over'): await pg.wait_for_timeout(600); return 'over'
                    if s['ov']: await pg.locator('#sheet .go, #sheet [data-a=shut]').first.tap(); await pg.wait_for_timeout(300); continue
                    if s['fog']:
                        if fog is None: return 'fog'
                        await shot('fog'); await tap('#fogq [data-v="%d"]'%fog,0,500); print('fog taken',await ev("!!(C&&C.fog&&C.fog.on)")); continue
                    if s['boon']: await tap('#boons button',0,400); continue
                    if s['busy']: await pg.wait_for_timeout(120); continue
                    if s['card']:
                        x,y,_=s['card']; await pg.touchscreen.tap(x,y); await pg.wait_for_timeout(130); q=await ev("(()=>{const e=document.querySelector('#hand .card.sel');if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
                        if q: await pg.touchscreen.tap(*q); await pg.wait_for_timeout(170)
                    else:
                        r=await ev("(()=>{const r=document.getElementById('endt').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"); await pg.touchscreen.tap(*r); await pg.wait_for_timeout(200)
                return 'time'
            ns={'pg':pg,'ev':ev,'tap':tap,'shot':shot,'fight':fight}
            src=open(f'/home/claude/studio/harbour/sc_{which}.py').read(); body='async def go(pg,ev,tap,shot,fight):\n'+''.join('    '+l+'\n' for l in src.splitlines()); exec(body,ns); await ns['go'](pg,ev,tap,shot,fight); print('errors',len(errs)); await b.close()
    finally: sv.kill()
asyncio.run(main())

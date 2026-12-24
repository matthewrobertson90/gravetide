"""python3 bot.py cls tier bio WxH [maxsteps] : plays a whole map by touch. Pictures bot_*.png at events"""
import asyncio,json,sys,subprocess,os,time
from playwright.async_api import async_playwright
cls,tier,bio,sz,*r=sys.argv[1:]; W,H=map(int,sz.split('x')); N=int(r[0]) if r else 400; SEED=int(os.environ.get('SEED','5')); EV=os.environ.get('EVERY')
NEXT=open('/tmp/e_ui/next.js').read()
async def main():
    sv=subprocess.Popen(['python3','-m','http.server','8831','-d','/tmp/e_ui/g'],stdout=-3,stderr=-3)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--disable-gpu','--disable-webgl','--disable-webgl2'] if not os.environ.get('GL') else ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); cx=await b.new_context(viewport={'width':W,'height':H},has_touch=W<700,reduced_motion='reduce'); pg=await cx.new_page(); errs=[]
            pg.on('pageerror',lambda e:(errs.append(1),print('ERR',(e.stack or str(e))[:600]) if len(errs)<6 else None))
            await pg.goto('http://localhost:8831/index.html',wait_until='domcontentloaded'); await pg.wait_for_function("typeof $!=='undefined'&&typeof fight!=='undefined'",timeout=60000); await pg.wait_for_timeout(2000)
            await pg.evaluate("h="+open(f"/tmp/e_ui/h_{cls}_{2 if int(tier)<4 else 5 if int(tier)<8 else 10}.json").read()+";DB.heroes=[h];DB.cur=0;DB.spd=3;$('town').hidden=true;$('start').hidden=true;document.querySelector('#gopen')?.remove()")
            await pg.evaluate(NEXT); await pg.evaluate(f"(()=>{{let q=(+'{tier}')*77+{SEED};setRng&&setRng(()=>{{q=(q*16807)%2147483647;return q/2147483647}});const n=ATLAS.filter(n=>n.bio=={bio}).sort((a,b)=>Math.abs(a.tier-{tier})-Math.abs(b.tier-{tier}))[0];fight(mapInfo(h,n.id,0,[]));auto=false}})()")
            tap=(lambda x,y: pg.touchscreen.tap(x,y)) if W<700 else (lambda x,y: pg.mouse.click(x,y)); last=None; same=0; t0=time.time(); log=[]; k=0; why={}
            for i in range(N):
                try: await pg.wait_for_function("!C||C.over||!F.busy()&&!C.ev.length&&!buf",timeout=20000)
                except Exception: print('busy for 20 s',await pg.evaluate("JSON.stringify([F.q.length,F.wait,ending,C.ev.length,$('ov').hidden])"))
                q=await pg.evaluate("NEXT()"); 
                if q['k']=='over': print('OVER',q); break
                key=json.dumps(q.get('sig')); same=same+1 if key==last else 0; last=key
                if same>5: print('STUCK',json.dumps(q)[:500]); await pg.screenshot(path=f'/tmp/e_ui/stuck_{cls}.png'); await pg.evaluate("select(-1);uDrop();C.endTurn();F.pull()"); same=0; continue
                why[q['k']]=why.get(q['k'],0)+1
                for x,y in q['taps']: await tap(x,y); await pg.wait_for_timeout(60)
                if EV and i%int(EV)==0: await pg.wait_for_timeout(500); await pg.screenshot(path=f'/tmp/e_ui/bot_{k}.png'); k+=1
            print(cls,'steps',i,'secs',round(time.time()-t0),why,await pg.evaluate("C&&JSON.stringify([C.turn,C.over,C.kills,C.portals])"),'errors',len(errs)); await pg.wait_for_timeout(1500); await pg.screenshot(path=f'/tmp/e_ui/end_{cls}.png'); await b.close()
    finally: sv.kill()
asyncio.run(main())

"""The tideline, frame by frame: tide.py out.png save WxH out|home [slow]. Animations and timers are slowed together, so each frame is the true one."""
import asyncio,json,sys,subprocess,random,io
from playwright.async_api import async_playwright
from PIL import Image
out,save,wh,way=sys.argv[1:5]; W,H=map(int,wh.split('x')); port=8900+random.randrange(200); K=int(sys.argv[5]) if len(sys.argv)>5 else 25
AT=[60,200,340,480,620,900,1080,1200,1300,1380,1520,1680] if way=='out' else [40,130,230,340,440,540,640,740,840,940,1080,1250]
if W>700: AT=AT[1::3]
async def main():
    sv=subprocess.Popen(['python3','-m','http.server',str(port),'-d','/home/claude/gravetide'],stdout=-3,stderr=-3); I=[]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); cx=await b.new_context(viewport={'width':W,'height':H},has_touch=W<700,device_scale_factor=3 if '3x' in out else 1,reduced_motion='reduce' if '-r' in out else 'no-preference')
            await cx.add_init_script("if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+json.dumps(open(f'/home/claude/studio/harbour/{save}.json').read().replace('"cls"','"gen":5,"cls"'))+";const _st=setTimeout;globalThis.SLOW=1;globalThis.setTimeout=(f,t,...a)=>_st(f,(t||0)*SLOW,...a)")
            pg=await cx.new_page(); pg.on('pageerror',lambda e:print('PAGEERR',(e.stack or str(e))[:500])); ev=pg.evaluate
            for _ in range(20):
                try: await pg.goto(f'http://localhost:{port}/index.html',wait_until='domcontentloaded'); break
                except Exception: await pg.wait_for_timeout(200)
            await pg.wait_for_function("document.getElementById('load').hidden",timeout=60000); await pg.wait_for_timeout(500)
            await ev("document.querySelector('[data-a=fplay]')?.click()"); await pg.wait_for_function("!$('town').hidden&&$('load').hidden",timeout=60000); await pg.wait_for_timeout(1500)
            await ev("document.querySelector('#ov:not([hidden])')&&shut()"); cd=await cx.new_cdp_session(pg); await cd.send('Animation.enable')
            async def slow(k): await cd.send('Animation.setPlaybackRate',{'playbackRate':1/k}); await ev(f"SLOW={k}")
            if way=='home':
                await ev("DB.spd=3;acts.hbhaul()"); await pg.wait_for_function("!!C&&!document.querySelector('.lau')",timeout=60000); await ev("auto=true;F.speed=3"); await pg.wait_for_function("C.turn>2||C.kills>6||C.over",timeout=60000); await pg.wait_for_timeout(1500)
            else: await ev("(async()=>{const M=S=>0})()")
            await slow(K); t0=await ev("performance.now()"); await ev("acts.hbhaul()" if way=='out' else "C.over='won';F.q=[];C.ev=[];auto=false;ended=true;finish()"); await ev("undefined")
            for t in AT:
                d=t*K-(await ev("performance.now()")-t0)
                if d>0: await pg.wait_for_timeout(d)
                late=(await ev("performance.now()")-t0)/K; I.append(Image.open(io.BytesIO(await pg.screenshot(animations='allow'))).convert('RGB')); print(t,round(late),end=' | ')
            await slow(1); await pg.wait_for_timeout(2500); print('left',await ev("[document.querySelectorAll('.lau').length,$('fight').className,$('fight').hidden,!!C]")); await b.close()
        n=min(len(I),6 if W<700 else 2); S=Image.new('RGB',((W+6)*n,(H+6)*((len(I)+n-1)//n)),'#f0f')
        for i,f in enumerate(I): S.paste(f,(i%n*(W+6),i//n*(H+6)))
        S.save(out)
    finally: sv.kill()
asyncio.run(main())

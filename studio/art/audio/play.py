"""The engine in the real game. python3 play.py [save] [seconds] [log.json]: title, harbour, a fight on auto (its calls are logged for mix.py), then changes of place, muting, missing files and no Web Audio."""
import asyncio,json,os,random,subprocess,sys
from playwright.async_api import async_playwright
UI=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')); port=8900+random.randrange(90); A=sys.argv[1:]+['mid','60','/tmp/snd/play.json'][len(sys.argv)-1:]
async def main():
    sv=subprocess.Popen([sys.executable,'-m','http.server',str(port),'-d',UI],stdout=-3,stderr=-3); E=[]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
            async def page(init='',route=None):
                cx=await b.new_context(viewport={'width':390,'height':844},has_touch=True); s=json.loads(open(f'{UI}/studio/harbour/{A[0]}.json').read()); s['snd']=s['mus']=True
                await cx.add_init_script("if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+json.dumps(json.dumps(s))+";"+init); g=await cx.new_page(); g.on('pageerror',lambda e:E.append('PAGE '+str(e)[:200])); g.on('console',lambda m:E.append('CON '+m.text[:160]) if m.type=='error' and not route else None)
                if route: await g.route(route,lambda r:r.abort())
                for _ in range(25):
                    try: await g.goto(f'http://localhost:{port}/index.html',wait_until='domcontentloaded'); break
                    except Exception: await asyncio.sleep(.2)
                await g.wait_for_function("document.getElementById('load').hidden",timeout=60000); return g
            g=await page(); W=g.wait_for_timeout; I=lambda: g.evaluate("(({files,mb,voices,track,fading,amb,I,plays,err})=>({mb,voices,track,fading,amb,I,plays,err}))(AU.info())")
            await W(4000); print('before the tap',await g.evaluate("[AC&&AC.state,AU.info().files]")); await g.mouse.click(195,60); await W(300); print('0.3 s after',await I()); await W(3000); print('title   ',await I())
            await g.evaluate("acts.fplay(DB.cur)"); await W(1500); print('crossing',await I()); await W(3500); print('harbour ',await I())
            await g.evaluate("window.LOG=[];{const T=performance.now();for(const n of ['sfx','music','intensity']){const f=window[n];window[n]=(...a)=>{LOG.push([Math.round(performance.now()-T),n,...JSON.parse(JSON.stringify(a))]);return f(...a)}}}; {const c=h.charts[0];fight(mapInfo(h,c.cid,c.r||0,c.m||[]));shut();auto=true;F.speed=1} 0")
            for k in range(int(A[1])//5):
                await W(5000)
                if k%3==0: print(f'fight {k*5+5:3} s',await I())
                if not await g.evaluate("!!C"): break
            json.dump(await g.evaluate("LOG"),open(A[2],'w'))
            await g.evaluate("music('none',{})"); await W(1200); print('held breath: score',await g.evaluate("0+AU.info().I>=0")); await g.evaluate("music('boss',{bio:3,boss:8})"); await W(1500); print('boss    ',await I()); await g.evaluate("sfx('boss',{id:'b_tide'})"); await g.evaluate("music('win')"); await W(900); print('win     ',await I()); await g.evaluate("F&&F.stop();C=null;town('atlas')"); await W(2000); print('waits   ',await I()); await W(7500); print('town    ',await I())
            await g.evaluate("SND=false;MUS=false"); n=await g.evaluate("AU.plays"); await W(2600); await g.evaluate("sfx('hit')"); print('all off ',await g.evaluate("AC.state"),'plays while off',await g.evaluate("AU.plays")-n); await g.evaluate("SND=true;MUS=true"); await W(900); print('back on ',await g.evaluate("AC.state")); print('errors',E); E.clear()
            T="()=>{wakeAudio();music('town');sfx('drop3');sfx('nonsense');intensity(.5);music('nowhere');return [AC&&AC.state,AU.info().err]}"
            for n,i,r in (('no Web Audio',"delete window.AudioContext;delete window.webkitAudioContext;delete window.OfflineAudioContext;delete window.webkitOfflineAudioContext",None),('audio refused',"window.AudioContext=function(){throw new Error('blocked')}",None),('files missing','','**/assets/snd/*'),('score missing','','**/assets/mus/*')): g=await page(i,r); x=await g.evaluate(T); await g.wait_for_timeout(2500); print(n,x,await g.evaluate("AU.info().track"),E); E.clear()
            await b.close()
    finally: sv.kill()
asyncio.run(main())

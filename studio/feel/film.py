"""python3 studio/feel/film.py out.jpg WxH save tier biome every_ms step step ...   Film a fight on a clock of its own: a frame every so many ms of game time, on one sheet.
save: a class (the sample hero of that class) or a file. steps: as in studio/fight/play.py (sq:y,c card:i cmd:text end wait:ms js:code), and bash (the best card at the best target until breath runs out, then end the turn).
A step starting with + is filmed until the field is still; the others are only played. every_ms as 80 or 80x24 (at most 24 frames a step). PORT=8791 sets the port."""
import asyncio,json,sys,subprocess,os
from playwright.async_api import async_playwright
o,sz,cls,tier,bio,ev,*st=sys.argv[1:]; W,H=map(int,sz.split('x')); ev,mx=(list(map(int,ev.split('x')))+[24])[:2]; port=os.environ.get('PORT','8791'); tmp=os.environ.get('TMPD','/tmp/film%s'%port); os.makedirs(tmp,exist_ok=True)
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sv=json.dumps(open(cls if os.path.exists(cls) else f'{root}/studio/s_{cls}.json').read().replace('"cls"','"gen":5,"cls"',1) if not os.path.exists(cls) else open(cls).read())
AIM=os.environ.get('AIM',''); START=f"const c=EG.aimChart(h,n.id,{tier},'{AIM}');h.charts=[c];fight(EG.launch(h,{{chart:c,lures:[]}}));" if AIM else 'fight(mapInfo(h,n.id,0,[]));'  # AIM=strip, run or hold: a chart that asks for that
async def main():
    srv=subprocess.Popen(['python3','-m','http.server',port,'-d',root],stdout=-3,stderr=-3); pics=[]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); cx=await b.new_context(viewport={'width':W,'height':H},has_touch=W<700); await cx.add_init_script("if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+sv+";globalThis.FXQ=2")
            pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:600])); await pg.goto(f'http://localhost:{port}/index.html',wait_until='domcontentloaded'); await pg.wait_for_timeout(2500)
            await pg.evaluate(f"(()=>{{let q=(+'{tier}')*77+{os.environ.get('SEED','5')};setRng&&setRng(()=>{{q=(q*16807)%2147483647;return q/2147483647}});const n=ATLAS.filter(n=>n.bio=={bio}).sort((a,b)=>Math.abs(a.tier-{tier})-Math.abs(b.tier-{tier}))[0];{START}auto=false}})()")
            await pg.wait_for_function("F.g&&!F.open",timeout=60000); await pg.wait_for_timeout(int(os.environ.get('WARM','3500')))
            # take the clock: rAF, timers and CSS animations all move only when told to
            await pg.evaluate("""(()=>{let T=performance.now();const R=new Map(),K=new Map();let id=1e6;performance.now=()=>T;const oc=clearTimeout;window.requestAnimationFrame=f=>{R.set(++id,f);return id};window.cancelAnimationFrame=i=>R.delete(i);window.setTimeout=(f,ms=0,...a)=>{K.set(++id,{at:T+ms,f:()=>f(...a)});return id};window.clearTimeout=i=>{K.delete(i);oc(i)};
              cancelAnimationFrame(F.raf);F.raf=0;F.last=T;const loop=n=>{F.raf=requestAnimationFrame(loop);const d=n-F.last;F.last=n;F.step(Math.max(0,Math.min(50,d))/1000)};F.raf=requestAnimationFrame(loop);try{handRaf=0;uWakeHand()}catch(e){}
              window.TICK=(ms,draw)=>{for(let g=0;g<ms;g+=16){T+=16;F.skip=!(draw&&g+16>=ms);for(const [i,k] of [...K])if(k.at<=T){K.delete(i);k.f()}const L=[...R.values()];R.clear();for(const f of L)f(T);for(const a of document.getAnimations()){if(!a.__h){a.__h=1;a.pause()}try{a.currentTime=(+a.currentTime||0)+16;const e=a.effect.getComputedTiming().endTime;if(a.currentTime>=e)a.finish()}catch(e){}}}}})()""")
            busy="F.busy()||C.ev.length>0||!!K_()"; await pg.evaluate("window.K_=()=>typeof ending!=='undefined'&&ending")
            async def shot(tag):
                n=f'{tmp}/f{len(pics)}.jpg'; await pg.screenshot(path=n,type='jpeg',quality=82); pics.append((n,tag))
            async def settle(film,tag):
                still=0
                for i in range(400):
                    f=film and len([1 for _,t in pics if t==tag])<mx; await pg.evaluate(f"TICK({ev if f else 160},{'true' if f else 'false'})")
                    if f: await shot(tag)
                    still=0 if await pg.evaluate(busy) else still+1
                    if still*(ev if f else 160)>=480: break
                await pg.evaluate("TICK(32,true)")
            tap=(lambda x,y: pg.touchscreen.tap(x,y)) if W<700 else (lambda x,y: pg.mouse.click(x,y))
            await settle(0,''); await shot('start')
            for k0,s0 in enumerate(st):
                film=s0[0]=='+'; s=s0.lstrip('+'); k,_,v=s.partition(':'); tag=f'{k0} {s}'
                if k=='sq':
                    y,c=v.split(','); r=await pg.evaluate(f"(()=>{{const p=F.at({y},{c}),r=$('cv').getBoundingClientRect();return [r.x+p.x,r.y+p.y-2]}})()"); await tap(*r)
                elif k=='card':
                    r=await pg.evaluate(f"(()=>{{const L=[...new Set(uFront)].sort((a,b)=>U_CS.get(String(C.hand[a].u)).tx-U_CS.get(String(C.hand[b].u)).tx),b=U_CS.get(String(C.hand[L[{v}]].u)).el.getBoundingClientRect();return [b.x+b.width*.3,b.y+b.height*.6]}})()"); await tap(*r)
                elif k=='cmd': await pg.evaluate(f"(()=>{{const b=[...document.querySelectorAll('#cmd button')].find(b=>b.textContent.includes('{v}'));b?b.click():console.log('no cmd')}})()")
                elif k=='end': await pg.evaluate("$('endt').click()")
                elif k=='wait': pass
                elif k=='js': print(await pg.evaluate(v))
                elif k=='bash':
                    for _ in range(12):
                        r=await pg.evaluate("(()=>{if(C.over)return 0;let b=null;C.hand.forEach((k,i)=>{const I=C.K[k.s];if(!C.canPay(k)||I.kind!=='skill')return;const q=C.best(I);if(q&&q.v>0&&(!b||q.v>b[3]))b=[i,q.y,q.c,q.v]});if(!b)return 0;tryPlay(b[0],b[1],b[2]);return 1})()")
                        if not r: break
                        await settle(film,tag)
                    continue
                await settle(film,tag); 
                if not film: await shot(tag)
            await b.close()
        from PIL import Image,ImageDraw
        n=len(pics); per=min(n,int(os.environ.get('PER','8' if W<700 else '3'))); z=float(os.environ.get('Z','.62' if W<700 else '.5')); w,h=int(W*z),int(H*z); s=Image.new('RGB',(w*per,h*((n+per-1)//per))); d=ImageDraw.Draw(s)
        for i,(x,t) in enumerate(pics): s.paste(Image.open(x).resize((w,h)),(w*(i%per),h*(i//per))); d.text((w*(i%per)+4,h*(i//per)+h-12),t,fill=(255,255,0))
        s.save(o,quality=86); print(n,'frames')
    finally: srv.kill()
asyncio.run(main())

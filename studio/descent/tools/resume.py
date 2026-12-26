"""python3 studio/descent/tools/resume.py : closing the page in the middle of a fight is no way out. A chart, a shore and a floor below: two turns, reload, continue; life, enemies, hand and turn must be the same."""
import asyncio,json,subprocess,os,sys
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); PORT=os.environ.get('PORT','8799')
SEE="(()=>C&&{life:Math.round(C.life),turn:C.turn,foes:[...C.ents.values()].filter(e=>e.hp>0).map(e=>[e.ty,e.y,e.c,Math.round(e.hp)]).sort().join(';'),hand:C.hand.map(c=>c.s).join(),mana:C.mana,me:[C.me.y,C.me.c].join()})()"
START={'chart':"(()=>{const c=h.charts.find(c=>c.t<=5)||(h.charts.push(EG.newChart?EG.newChart(h,'m10',5):{id:nextId(),cid:'m10',t:5,r:0,m:[],q:0,cor:0}),h.charts[h.charts.length-1]);mapGo(EG.launch(h,{chart:c}))})()",
 'shore':"(()=>{const o=OPEN.state(h);o.p='marsh';OPEN.go(h);mapGo(OPEN.map(h))})()",
 'down':"(()=>{const M=DOWN.start(h);M.downTake=DOWN.deal(h).slice(0,2);mapGo(M)})()"}
async def main():
    sv=subprocess.Popen(['python3','-m','http.server',PORT,'-d',ROOT],stdout=-3,stderr=-3); bad=0
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
            for k,go in START.items():
                cx=await b.new_context(viewport={'width':690,'height':735},has_touch=True); await cx.add_init_script("if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+json.dumps(open(f'{ROOT}/studio/s_pyre.json').read().replace('"cls"','"gen":5,"cls"')))
                pg=await cx.new_page(); pg.set_default_timeout(90000); pg.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:500])); await pg.goto(f'http://localhost:{PORT}/index.html',wait_until='domcontentloaded'); ready="document.getElementById('load').hidden"; await pg.wait_for_function(ready); await pg.wait_for_timeout(900)
                await pg.evaluate("(()=>{if(!$('start').hidden)FRONT.play(DB.cur??0);h.st.maps=Math.max(h.st.maps,20);h.maxTier=5;h.sea=5;if(h.gd)h.gd.off=1;delete h.opened;for(const n of ATLAS)if(!n.g&&n.tier<=5)h.done[n.id]=n.tier;OPEN.state(h);h.open.seen=1;STORY.state(h);for(const c of STORY.CARDS)h.tale.told[c.id]=1;delete h.news;shut();save(1)})()")
                await pg.evaluate(go); await pg.wait_for_function("!$('fight').hidden"); await pg.wait_for_timeout(3500)
                if k=='down': await pg.wait_for_function("C?.ask?.k==='door'"); await pg.wait_for_timeout(900); await pg.evaluate("acts.ddoor(0)"); await pg.wait_for_timeout(2500)
                await pg.evaluate("(()=>{let g=0;while(!C.over&&!C.ask&&g++<80&&([...C.ents.values()].filter(e=>e.hp>0&&!e.slp).length<2||C.turn<3)){if(C.offer)C.takeBoon(0);else C.autoStep()}F.speed=9;F.pull();hand();pend()})()"); await pg.wait_for_timeout(2500)
                a=await pg.evaluate(SEE); r0=await pg.evaluate("h.open?.ropes"); await pg.reload(wait_until='domcontentloaded'); await pg.wait_for_function(ready); await pg.wait_for_timeout(1500)
                await pg.evaluate("(()=>{if(!$('start').hidden)FRONT.play(DB.cur??0)})()"); await pg.wait_for_timeout(5000)
                if not await pg.evaluate("!!C"):  # held: the harbour says a fight is waiting
                    print('  in the harbour:',await pg.evaluate("($('sheet')?.innerText||'').slice(0,160)+' | '+[...document.querySelectorAll('#sheet button,#main button.go')].map(b=>b.innerText.replace(/\\n/g,' ')).slice(0,6).join(' / ')"))
                    await pg.evaluate("[...document.querySelectorAll('#sheet button.go')].pop()?.click()"); await pg.wait_for_timeout(5000)
                z=await pg.evaluate(SEE); ok=a==z; bad+=not ok; print(k,'same' if ok else 'DIFFERENT',a if ok else (a,z),'ropes',r0,await pg.evaluate("h.open?.ropes")); await pg.screenshot(path=f'/tmp/w/res_{k}.png'); await cx.close()
            await b.close()
    finally: sv.kill()
    sys.exit(1 if bad else 0)
asyncio.run(main())

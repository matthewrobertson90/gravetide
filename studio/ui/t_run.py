"""New salvor by touch, first-map hints, a whole map, the haul, next map; then damaged saves; then a mid-map close."""
import asyncio,json,subprocess
from playwright.async_api import async_playwright
SAVE=json.load(open('/home/claude/studio/s_storm.json')) 
SAVE=json.loads(SAVE) if isinstance(SAVE,str) else SAVE
K='gravetide.save.v1'
async def main():
    sv=subprocess.Popen(['python3','-m','http.server','8797','-d','/home/claude/gravetide'],stdout=-3,stderr=-3); U='http://localhost:8797/index.html'
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':780},has_touch=True); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:500]))
            await pg.goto(U,wait_until='domcontentloaded'); await pg.wait_for_function("$('load').hidden",timeout=60000); await pg.click('[data-v=pyre]'); await pg.wait_for_function("$('load').hidden",timeout=60000); print('hero',await pg.evaluate("h.cls")); await pg.wait_for_timeout(600); await pg.screenshot(path='n/r_town.png')
            await pg.evaluate("mapGo(typeof EG!=='undefined'?EG.launch(h,{chart:EG.freeRun(h,ATLAS.find(n=>isOpen(h,n.id)).id),lures:[]}):mapInfo(h,'m0',0,[]))"); await pg.wait_for_function("C&&$('load').hidden",timeout=60000); await pg.wait_for_timeout(500); await pg.click('[data-a=coach]'); await pg.wait_for_function("!$('coach').hidden",timeout=30000); await pg.wait_for_timeout(300); await pg.screenshot(path='n/r_coach.png'); await pg.evaluate("acts.coachoff();DB.spd=3;F.speed=3;auto=true")
            await pg.wait_for_function("!C",timeout=120000); await pg.wait_for_timeout(300); await pg.touchscreen.tap(195,60); await pg.wait_for_timeout(900); print('skipped reveal',await pg.evaluate("[...document.querySelectorAll('.rv:not(.sh)')].length"),await pg.evaluate("$('ht').textContent"))
            await pg.click('.pick button >> nth=0'); await pg.wait_for_timeout(300); await pg.screenshot(path='n/r_end.png'); await pg.click('.endr .go'); await pg.wait_for_timeout(900); print('after next',await pg.evaluate("[tab,$('ov').hidden,!!C]")); await pg.screenshot(path='n/r_next.png')
            # hand played by touch
            await pg.evaluate("shut();DB.sigs={pyre:1};DB.spd=2;fight(mapInfo(h,'m0',0,[]))"); await pg.wait_for_function("!F.busy()&&!handRaf",timeout=60000); n0=await pg.evaluate("C.played"); r=await pg.evaluate("(()=>{const i=C.hand.findIndex((c,i)=>uFront[i]===i&&C.canPay(c)),r=$('hand').children[i].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()"); await pg.touchscreen.tap(*r); await pg.wait_for_timeout(500); await pg.touchscreen.tap(*r); await pg.wait_for_timeout(700); print('tap tap plays',n0,await pg.evaluate("C.played"))
            # keyboard
            await pg.wait_for_function("!F.busy()"); n1=await pg.evaluate("C.played"); await pg.keyboard.press('1'); await pg.wait_for_timeout(200); await pg.keyboard.press('1'); await pg.wait_for_timeout(500); print('keys play',n1,await pg.evaluate("C.played"))
            await pg.evaluate("C.got&&(C.got.letters[LETTERS[0].id]=2,C.got.glass=3);C.loot.push(makeItem(9,2));pend()"); l0=await pg.evaluate("[h.bag.length,JSON.stringify(h.letters),h.glass]"); 
            await pg.evaluate("window.removeEventListener('pagehide',uPut2)"); await pg.reload(wait_until='domcontentloaded'); await pg.wait_for_function("$('load').hidden",timeout=60000); print('recovered',l0,await pg.evaluate("[h.bag.length,JSON.stringify(h.letters),h.glass]")); await cx.close()
            H0=SAVE['heroes'][0]
            def dmg(f): d=json.loads(json.dumps(SAVE)); f(d,d['heroes'][0]); return json.dumps(d)
            cases={'null bits':dmg(lambda d,x:x.update(bag=[None,{'b':999},{'b':1,'il':5,'r':4},{'b':1,'il':5,'r':3,'u':9999}],gear=None,tree='x',charts='no',lures=[1],letters={'zz':3},keys=5)),'no skills':dmg(lambda d,x:x.update(skills=None,gems=None,cur=None)),'cut short':json.dumps(SAVE)[:900],'old':json.dumps(SAVE),'number':'7'}
            for n,s in cases.items():
                cx=await b.new_context(viewport={'width':390,'height':780}); await cx.add_init_script(f"localStorage[{json.dumps(K)}]={json.dumps(s)}"); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',n,(e.stack or str(e))[:300])); await pg.goto(U,wait_until='domcontentloaded'); await pg.wait_for_function("$('load').hidden",timeout=60000)
                print(n,await pg.evaluate("(()=>{if(!h)return 'start screen';for(const t of ['gear','skills','tree','hero','atlas'])town(t);return ['ok',h.bag.length,h.lvl]})()")); await cx.close()
            await b.close()
    finally: sv.kill()
asyncio.run(main())

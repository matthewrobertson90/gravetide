"""old saves stay open, the second salvor is not taught again, replay works, and the guest prompt waits for the last line"""
import asyncio,subprocess,json
from playwright.async_api import async_playwright
async def main():
    sv=subprocess.Popen(['python3','-m','http.server','8473','-d','/home/claude/gravetide'],stdout=-3,stderr=-3); S='/home/claude/studio/front/guide_shots/'
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox']); await asyncio.sleep(1)
            for f in ('early','mid','late2'):
                cx=await b.new_context(viewport={'width':390,'height':780},has_touch=True); await cx.add_init_script("if(!localStorage['gravetide.save.v1'])localStorage['gravetide.save.v1']="+json.dumps(open(f'/home/claude/studio/harbour/{f}.json').read())); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',str(e)[:400])); ev=pg.evaluate
                await pg.goto('http://localhost:8473/index.html',wait_until='domcontentloaded'); await pg.wait_for_function("$('load').hidden",timeout=90000); await ev("FRONT.play(0)"); await pg.wait_for_timeout(2500); print(f,await ev("[h.gd.s,h.gd.off,[...$('town').classList].filter(c=>c.startsWith('gh-')),[...document.querySelectorAll('#nav button,.flags button')].every(e=>getComputedStyle(e).visibility==='visible'),GUIDE.cur(),$('gnext').innerText.replace(/\\n/g,' '),h.st.maps]")); await pg.screenshot(path=S+f'old_{f}.jpg',type='jpeg')
                if f=='early':
                    print(' second salvor:',await ev("(()=>{const x=newHero('reaver');DB.heroes.push(x);DB.cur=DB.heroes.length-1;h=x;P0=null;const r=guideStart(x);town('atlas');return [r,x.gd.s,[...$('town').classList].filter(c=>c.startsWith('gh-')).length]})()")); await ev("mapGo(EG.launch(h,{chart:h.charts[0],lures:[]}))"); await pg.wait_for_function("!!C&&!$('fight').hidden&&$('load').hidden",timeout=60000); await pg.wait_for_timeout(2500); print('  shaped:',await ev("C.map.gd||0"),'says',await ev("GUIDE.cur()")); await ev("acts.leave()"); await pg.wait_for_timeout(1200); await ev("acts.done()"); await ev("guideReplay();mapGo(EG.freeRun?EG.launch(h,{chart:EG.freeRun(h,'m0')}):0)"); await pg.wait_for_function("!!C&&!$('fight').hidden&&$('load').hidden",timeout=60000); await pg.wait_for_timeout(3500); print('  after replay: shaped',await ev("C.map.gd||0"),'says',await ev("GUIDE.cur()"))
                if f=='mid': await pg.wait_for_timeout(9000); print(' prompt:',await ev("[ACC.on,ACC.state,!!DB._kept,$('ov').hidden?'':$('sheet').innerText.slice(0,60)]"))
                await cx.close()
            cx=await b.new_context(viewport={'width':390,'height':780},has_touch=True); await cx.add_init_script("localStorage['gravetide.emu']='{}'"); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',str(e)[:400])); ev=pg.evaluate; await pg.goto('http://localhost:8473/index.html',wait_until='domcontentloaded'); await pg.wait_for_function("$('load').hidden",timeout=90000)
            await ev("(()=>{const x=newHero('storm');x.gd={v:1,s:3,d:{},r:{},kd:1};for(const k of ['strike','aim','breath','brace','sig','boss','wind','boon','fit','tree','case','kindle','paid'])x.gd.d[k]=1;x.st.maps=3;x.letters={l0:1};DB.heroes.push(x);DB.cur=DB.heroes.length-1;h=x;P0=null;$('start').hidden=true;town('atlas')})()")
            seq=[]; 
            for i in range(90):
                await pg.wait_for_timeout(250); a=await ev("[GUIDE.cur()&&GUIDE.cur().slice(0,40),$('ov').hidden?'':$('sheet').innerText.slice(0,40).replace(/\\n/g,' ')]")
                if a[0] and a[1]: print('BOTH AT ONCE',a)
                if not seq or seq[-1][1]!=a: seq.append((round(i*.25,1),a))
                if a[0] and i%8==7: await ev("document.querySelector('[data-a=gdok]').click()")
                if a[1]: break
            for x in seq: print('  ',x)
            print(await ev("[ACC.on,ACC.state,!!DB._kept,h.gd.d.bye]")); await pg.screenshot(path=S+'account_prompt.jpg',type='jpeg'); await b.close()
    finally: sv.kill()
asyncio.run(main())

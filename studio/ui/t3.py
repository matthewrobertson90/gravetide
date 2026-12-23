"""QA list checks: damaged saves, sideways and very small phones, blocked storage, swipe away, boss hint."""
import asyncio,json,copy
from playwright.async_api import async_playwright
SAVE=json.load(open('save.json')); U='file:///home/claude/studio/ui/site/index.html'; K='gravetide.save.v1'
def dmg():
    o={}; m=lambda f:(lambda d:(f(d,d['heroes'][0]),d)[1])(copy.deepcopy(SAVE))
    o['good']=json.dumps(SAVE); o['old, no fields']=json.dumps(m(lambda d,h:[h.pop(k,None) for k in('atlas','filt','dust','nodes','newG','st','keys','pending')]))
    o['unknown item']=json.dumps(m(lambda d,h:h['bag'].append({'b':999,'il':3,'r':1,'id':5,'n':'x'}))); o['unknown gem']=json.dumps(m(lambda d,h:(h['gems'].update({'zzz':2}),h['skills']['main'].update({'id':'gone','s':['nope']})))); o['bad tree']=json.dumps(m(lambda d,h:h['tree'].append(9999))); o['nan']=json.dumps(m(lambda d,h:h.update(lvl=None,xp='a',gear=None)))
    o['cut short']=o['good'][:3000]; o['not a save']='[1,2]'; return o
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--allow-file-access-from-files'])
        for n,s in dmg().items():
            cx=await b.new_context(viewport={'width':390,'height':780}); await cx.add_init_script(f"if(!sessionStorage.k){{sessionStorage.k=1;localStorage[{json.dumps(K)}]={json.dumps(s)}}}"); pg=await cx.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:90])); await pg.goto(U,wait_until='domcontentloaded'); await pg.wait_for_timeout(300)
            r=await pg.evaluate("(()=>{const o=[DB.heroes.length,h&&h.lvl,h&&h.bag.length,h&&h.tree.length];if(h)for(const t of ['gear','skills','tree','hero','atlas'])town(t);return [...o,!!localStorage['gravetide.save.v1.broken']]})()"); print(n.ljust(15),r,er); await cx.close()
        for W,H in ((780,360),(844,390),(320,568),(320,640)):
            cx=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=1.5); await cx.add_init_script(f"localStorage[{json.dumps(K)}]={json.dumps(json.dumps(SAVE))}"); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); await pg.goto(U,wait_until='domcontentloaded'); await pg.wait_for_function("$('load').hidden")
            for t in ('atlas','gear'): await pg.evaluate(f"town('{t}')"); await pg.wait_for_timeout(300); await pg.screenshot(path=f'shots/q_{W}_{H}_{t}.png')
            await pg.evaluate("fight(mapInfo(h,'m1',0,[]))"); await pg.wait_for_timeout(2600); await pg.wait_for_function("!handRaf",timeout=60000)
            print(W,H,await pg.evaluate("(()=>{const q=i=>{const r=$(i).getBoundingClientRect();return [i,r.left|0,r.top|0,r.right|0,r.bottom|0].join(' ')};return [q('fld'),q('hud'),q('hand'),q('endt'),q('om'),document.documentElement.scrollWidth,[...$('hand').children].filter(e=>{const r=e.getBoundingClientRect();return r.left<$('hand').getBoundingClientRect().left-1||r.right>innerWidth+1}).length]})()")); await pg.screenshot(path=f'shots/q_{W}_{H}_fight.png'); await cx.close()
        cx=await b.new_context(viewport={'width':390,'height':780},device_scale_factor=1.5); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); await pg.goto(U); await pg.click('[data-v=pyre]'); await pg.wait_for_function("$('load').hidden")
        await pg.evaluate("DB.seen=1;DB.coach=8;fight(mapInfo(h,'m0',0,[]))"); await pg.wait_for_timeout(500); print('pending on hide',await pg.evaluate("(()=>{C.loot.push(makeItem(5,1));h.pending=null;dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage['gravetide.save.v1']).heroes[0].pending.loot.length})()"))
        await pg.evaluate("for(const e of [...C.ents.values()])C.put(e,0);C.ents.clear();C.queue=[];C.wi=C.waves.length-2;C.offer=null;F.V.clear();C.ev=[];F.q=[];C.nextWave();C.waves[C.wi].boon=0;F.pull()")
        try: await pg.wait_for_function("!$('coach').hidden",timeout=60000); await pg.wait_for_timeout(300)
        except Exception as e: print('no boss hint',await pg.evaluate("[DB.coach,!!C.boss,F.busy(),!!C.offer]"))
        await pg.screenshot(path='shots/q_boss.png'); await pg.evaluate("Storage.prototype.setItem=()=>{throw 1};save()"); print('blocked storage:',await pg.evaluate("$('toast').hidden?'':$('toast').textContent")); await b.close()
asyncio.run(main())

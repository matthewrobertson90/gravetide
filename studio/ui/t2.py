"""Second pass checks: loader, coach marks, hand piles, suggestions."""
import asyncio,json,sys
from playwright.async_api import async_playwright
SAVE=json.load(open('/home/claude/studio/ui/save.json')); U='file:///home/claude/studio/ui/site/index.html'
HAND="""(()=>{const r=[],W=innerWidth,F=[...new Set(uFront)].map(i=>$('hand').children[i]);for(const el of F){const b=el.getBoundingClientRect(),n=el.querySelector('.nm').getBoundingClientRect();const f=parseFloat(getComputedStyle(el.querySelector('.nm')).fontSize);if(f<13)r.push('nm font '+f.toFixed(1)+' '+el.querySelector('.nm').textContent);if(b.left<0||b.right>W)r.push('off '+el.ariaLabel+' '+b.left.toFixed(0)+' '+b.right.toFixed(0));for(const o of F)if(o!==el&&+o.style.zIndex>+el.style.zIndex){const q=o.getBoundingClientRect();if(q.left<n.right-n.width*.07&&q.right>n.left+n.width*.07)r.push('cover '+el.ariaLabel+' by '+o.ariaLabel)}}const c=$('hand').firstChild.getBoundingClientRect();return [r,F.length,'cw '+$('hand').style.getPropertyValue('--cw')]})()"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--allow-file-access-from-files'])
        for W,Hh in ((390,780),(360,640),(1200,800)):
            cx=await b.new_context(viewport={'width':W,'height':Hh},device_scale_factor=1.5 if W<500 else 1); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e.stack))
            await pg.goto(U,wait_until='domcontentloaded'); await pg.wait_for_timeout(60); await pg.screenshot(path=f'shots/t_{W}_load.png'); t=0
            while not await pg.evaluate("$('load').hidden"): await pg.wait_for_timeout(50); t+=50
            print(W,'loader gone after',t,'ms'); await pg.click('[data-v=pyre]'); await pg.wait_for_function("$('load').hidden"); await pg.evaluate("h.skills.rite='hex'"); await pg.click('.over .go'); await pg.click('[data-a=enter]'); await pg.wait_for_selector('#sheet [data-a=coach]'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'shots/t_{W}_intro.png'); await pg.click('#sheet .go')
            print('fallbacks at start',await pg.evaluate("[...document.querySelectorAll('#hand .pw')].length"))
            seen=[]
            async def co(): return await pg.evaluate("$('coach').hidden?null:coachOn&&coachOn.b")
            async def shot(k):
                if k not in seen: seen.append(k); await pg.wait_for_timeout(120); await pg.screenshot(path=f'shots/t_{W}_co{k}.png')
            for i in range(170):
                await pg.wait_for_timeout(120); k=await co()
                if k: await shot(k)
                if not await pg.evaluate("!!C&&!C.over"): break
                if await pg.evaluate("!$('boons').hidden"): await pg.evaluate("acts.boon(0)"); continue
                if await pg.evaluate("F.busy()"): continue
                if k==1 and i<30:
                    a=await pg.evaluate("(()=>{const i=C.hand.findIndex((c,i)=>uFront[i]===i&&C.canPay(c)&&C.K[c.s].kind=='skill'),r=$('hand').children[i].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()"); await pg.mouse.click(*a); await pg.wait_for_timeout(500); await pg.screenshot(path=f'shots/t_{W}_co1b.png'); await pg.mouse.click(*a); continue
                r=await pg.evaluate("(()=>{F.speed=3;const i=C.hand.findIndex(c=>C.canPay(c)&&C.K[c.s].kind=='skill');if(i<0||!C.ents.size){if(coachOn?.b==4||!DB.coach||!(DB.coach&4)||coachOn?.b==16)$('endt').click();return 0}const c=C.hand[i],b=C.best(C.K[c.s]);tryPlay(i,b?.y||0,b?.c||0);return 1})()")
            print('hints seen',seen,'left',await pg.evaluate("DB.coach"),'over',await pg.evaluate("C&&C.over"))
            await cx.close()
            cx=await b.new_context(viewport={'width':W,'height':Hh},device_scale_factor=1.5 if W<500 else 1); await cx.add_init_script("if(!localStorage['gravetide.save.v1'])localStorage['gravetide.save.v1']="+json.dumps(json.dumps(SAVE))); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e.stack)); await pg.goto(U); await pg.wait_for_function("$('load').hidden")
            for nm,js in (('sug',"town('skills');acts.sugsup('main')"),('sug2',"shut();acts.sugsup('second')")): 
                ms=await pg.evaluate("()=>{const t=performance.now();"+js+";return performance.now()-t}"); await pg.wait_for_timeout(400); await pg.screenshot(path=f'shots/t_{W}_{nm}.png'); print(nm,round(ms),'ms',await pg.evaluate("$('sheet').innerText.replace(/\\n+/g,' | ').slice(0,230)"))
            ms=await pg.evaluate("()=>{shut();town('tree');const t=performance.now();acts.sugtree();return performance.now()-t}"); await pg.wait_for_timeout(500); await pg.screenshot(path=f'shots/t_{W}_sugt.png'); print('tree',round(ms),'ms',await pg.evaluate("document.querySelector('.over').innerText.replace(/\\n+/g,' | ')")); n=await pg.evaluate("[h.tree.length,P0.dmg]"); await pg.click('[data-a=sugtake]'); print('taken',n,await pg.evaluate("[h.tree.length,P0.dmg,treePoints(h),new Set(h.tree).size]"))
            await pg.evaluate("DB.seen=1;h.skills.main.id='reapersarc';h.skills.second.id='glacierspike';h.skills.rite='bloodletting';changed();fight(mapInfo(h,'m0',0,[]))"); await pg.wait_for_timeout(2500)
            for nm,h_ in (('five','main main second rite main'),('nine','main main main second second rite rite main second main'),('four','main main grant second second rite'),('two','main rite')):
                await pg.evaluate("(q)=>{C.K.grant=C.K.grant||{...C.K.main,id:'starfall',sk:SKILLS.starfall,slot:'grant',cost:2};U_CS.clear();$('hand').innerHTML='';C.hand=q.split(' ').map((s,i)=>({s,u:'z'+q.length+i}));sel=-1;hand()}",h_); await pg.wait_for_function("!handRaf"); print(nm,await pg.evaluate(HAND)); await pg.screenshot(path=f'shots/t_{W}_h{nm}.png')
            await pg.evaluate("select(0)"); await pg.wait_for_timeout(700); await cx.close()
        await b.close()
asyncio.run(main())

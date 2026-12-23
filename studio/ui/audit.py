"""Type size, tap target, clipped text and horizontal overflow audit on every screen at three sizes; also reduced motion, keyboard and keyword help."""
import asyncio,json
from playwright.async_api import async_playwright
SAVE=json.load(open('/home/claude/studio/ui/save.json'))
A="""(()=>{const o=[];const vis=e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!='hidden'};
for(const e of document.querySelectorAll('body *')){if(!vis(e)||e.closest('svg')&&e.tagName!='text')continue;const t=[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim());if(t&&!e.closest('svg')){const f=parseFloat(getComputedStyle(e).fontSize);if(f<13)o.push('small '+f+' '+e.textContent.slice(0,20));if(!e.closest('.card')&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!='inline')o.push('clip '+e.tagName+'.'+e.className+' '+e.scrollWidth+'>'+e.clientWidth+' '+e.textContent.slice(0,24))}}
for(const b of document.querySelectorAll('button')){if(!vis(b)||b.matches('.kw')||b.closest('.card'))continue;const r=b.getBoundingClientRect();if(r.height<43.5||r.width<43.5)o.push('tap '+(r.width|0)+'x'+(r.height|0)+' '+(b.textContent||b.ariaLabel||'').slice(0,20))}
for(const c of document.querySelectorAll('.card .nm')){if(c.scrollWidth>c.clientWidth+1)o.push('card '+c.textContent)}
for(const g of [...new Set(typeof uFront=='undefined'?[]:uFront)]){const c=$('hand').children[g];if(!c||!handRaf&&!vis(c))continue;const b=c.getBoundingClientRect();if(!handRaf&&(b.left<0||b.right>innerWidth))o.push('off '+c.ariaLabel)}
if(document.documentElement.scrollWidth>innerWidth)o.push('wide '+document.documentElement.scrollWidth);return [...new Set(o)].slice(0,14)})()"""
S=[("atlas","town('atlas')"),("map","acts.map('m1')"),("map3","acts.dgr(3)"),("apass","acts.atlaspass()"),("gear","shut();town('gear')"),("item","acts.item(h.bag.find(x=>x.r==2).id)"),("skills","shut();town('skills')"),("sugsup","acts.sugsup('main')"),("sugtree","shut();town('tree');acts.sugtree()"),("gem","acts.gemsl('main')"),("sup","acts.supsl('main.0')"),("node","shut();town('tree');acts.node(17)"),("hero","town('hero')"),("help","acts.help()"),("codes","acts.codes()"),("heroes","acts.heroes()"),("start","shut();startScreen()"),("fight","C=null;fight(mapInfo(h,'m3',1,[]))"),("sel","select(0)"),("boon","C.offer=[BOONS[4],BOONS[9],BOONS[7]];uBoons()"),("end","$('boons').hidden=true;C.offer=null;C.loot=[0,1,2,2].map(r=>makeItem(50,r));C.cur={flux:1};C.over='won';C.ev=[];F.q=[];ended=true;finish()")]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--allow-file-access-from-files'])
        for (w,hh,rm) in ((390,780,'no-preference'),(360,640,'reduce'),(1200,800,'no-preference')):
            cx=await b.new_context(viewport={'width':w,'height':hh},reduced_motion=rm); await cx.add_init_script("if(!localStorage['gravetide.save.v1'])localStorage['gravetide.save.v1']="+json.dumps(json.dumps(SAVE)))
            pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',e.stack)); await pg.goto('file:///home/claude/studio/ui/site/index.html'); await pg.wait_for_function("$('load').hidden")
            for n,j in S:
                await pg.evaluate("()=>{"+j+"}"); await pg.wait_for_timeout(350); r=await pg.evaluate(A)
                if r: print(w,n,r)
                if n=='item' and w==390: await pg.click('#sheet .kw >> nth=0'); await pg.wait_for_timeout(150); await pg.screenshot(path='shots/kw.png'); await pg.keyboard.press('Escape'); print('kw hidden',await pg.evaluate("$('kwt').hidden"),'sheet open',await pg.evaluate("!$('ov').hidden")); await pg.keyboard.press('Tab'); print('focus',await pg.evaluate("document.activeElement.className||document.activeElement.textContent"))
                if n=='fight': await pg.wait_for_timeout(1500)
            if w==390:
                await pg.evaluate("acts.gp(acts._r.r.choice[0])") ; await pg.evaluate("acts.done()"); await pg.wait_for_timeout(500); await pg.screenshot(path='shots/after.png'); print('scr',await pg.evaluate("[tab,$('ov').hidden,document.getElementById('uni')]"))
            await cx.close()
        await b.close()
asyncio.run(main())

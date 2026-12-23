"""UI screenshot driver: python snap.py <outprefix> <WxH> [screens,comma] ; seeded mid-game save"""
import asyncio,json,sys,os
from playwright.async_api import async_playwright
OUT='/home/claude/studio/ui/shots'; os.makedirs(OUT,exist_ok=True)
pre=sys.argv[1]; W,H=map(int,sys.argv[2].split('x')); want=sys.argv[3].split(',') if len(sys.argv)>3 else None
SAVE=json.load(open('/home/claude/studio/ui/save.json'))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage']); cx=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=1.5 if W<500 else 1,has_touch=W<500)
        await cx.add_init_script("if(!localStorage['gravetide.save.v1']&&!window.name)localStorage['gravetide.save.v1']="+json.dumps(json.dumps(SAVE)))
        pg=await cx.new_page(); 
        if os.environ.get('FAKE'):
            async def rt(r):
                f='/home/claude/gravetide/'+r.request.url.split('/site/')[1]
                if os.path.exists(f): await r.continue_()
                else: await r.fulfill(path='/home/claude/gravetide/assets/item/orb.webp',content_type='image/webp')
            await pg.route('**/assets/**',rt)
        pg.on('pageerror',lambda e:print('ERR',e.stack)); pg.on('console',lambda m:print('LOG',m.text) if m.type=='error' and 'ERR_' not in m.text else None)
        await pg.goto('file:///home/claude/studio/ui/site/index.html',wait_until='domcontentloaded'); await pg.wait_for_function("$('load').hidden")
        async def s(n,js=None,wait=700):
            if want and n not in want: return
            if js: await pg.evaluate(js)
            await pg.wait_for_timeout(wait); await pg.screenshot(path=f'{OUT}/{pre}_{n}.png')
        await s('atlas',"shut();town('atlas')")
        await s('map',"shut();town('atlas');acts.map((ATLAS.filter(n=>isOpen(h,n.id)&&!h.done[n.id])[0]||{id:'abyss'}).id)")
        await s('apass',"acts.atlaspass()")
        await s('gear',"shut();town('gear')")
        await s('gear2',"shut();town('gear');$('main').firstElementChild.scrollTop=600")
        await s('item',"town('gear');acts.item((h.bag.find(x=>x.r==2)||h.bag[0]).id)")
        await s('uniq',"town('gear');acts.item((h.bag.find(x=>x.r==3)||h.bag[0]).id)")
        await s('skills',"shut();town('skills')")
        await s('gemsl',"town('skills');acts.gemsl('main')")
        await s('supsl',"town('skills');acts.supsl('main.0')")
        await s('tree',"shut();selN=null;town('tree')")
        await s('node',"town('tree');acts.node(TREE.find(n=>n.t=='notable'&&!h.tree.includes(n.id)&&n.s==TREE[h.tree[0]].s)?.id??17)")
        await s('hero',"shut();town('hero')")
        await s('start',"shut();startScreen()",1500)
        await s('start2',"shut();startScreen();$('start').scrollTop=9999",900)
        F0="shut();C=null;(()=>{const n=ATLAS.filter(n=>isOpen(h,n.id)&&!h.done[n.id])[0]||ATLAS[20];const s=nodeState(n.id);fight(mapInfo(h,n.id,1,s.m))})()"
        await s('fight',F0,3200)
        await s('sel',"select(C.hand.findIndex(c=>c.s=='main')>=0?C.hand.findIndex(c=>c.s=='main'):0)",600)
        if not want or 'end' in want:
            await pg.evaluate(F0); await pg.wait_for_timeout(1500); await pg.evaluate("C.loot=C.loot.concat([1,2,0,2,3,1,0,2,3,0,1].map(r=>makeItem(50,r)));C.cur={flux:3,graft:1};C.over='won';F.q=[];C.ev=[];ended=true;finish()"); 
            for i,t in enumerate([500,700,900,2600]): await pg.wait_for_timeout(t); await pg.screenshot(path=f'{OUT}/{pre}_end{i}.png')
        await b.close()
asyncio.run(main())

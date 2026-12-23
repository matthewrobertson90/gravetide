"""shot.py W H scene[,scene] : screenshots into ui/n/<W>_<scene>.png and one contact sheet n/sheet.png"""
import asyncio,json,sys,subprocess
from playwright.async_api import async_playwright
from PIL import Image
W,H=int(sys.argv[1]),int(sys.argv[2]); S=sys.argv[3].split(','); CL=sys.argv[4] if len(sys.argv)>4 else 'reaver'; DS=float(sys.argv[5]) if len(sys.argv)>5 else 1.5
J={'atlas':"town('atlas')",'gear':"town('gear')",'skills':"skT='gems';skG=null;town('skills')",'skhold':"skT='gems';town('skills');acts.skhold(document.querySelector('.pg:not(.no)').dataset.v)",'swap':"skG=null;acts.sktab('swap')",'aura':"acts.gemsl('aura')",'tree':"skF='main';selN=null;town('tree')",'node':"town('tree');acts.node(TREE.find(n=>n.t=='notable'&&!h.tree.includes(n.id)&&n.s==TREE[h.tree[0]].s).id)",'hero':"heT='trade';town('hero')",'nums':"acts.hetab('nums')",'opts':"acts.hetab('opts')",
'item':"town('gear');acts.item(h.bag.find(x=>x.r==3).id)",'rare':"town('gear');acts.item(h.bag.find(x=>x.r==2).id)",'bench':"town('gear');acts.item(h.bag.find(x=>x.r==2).id);acts.bench();acts.cpick('flux')",'insp':"shut();uInspect(h.bag.find(x=>x.r==3))",'trader':"document.querySelector('#insp')?.remove();acts.trader()",'embers':"acts.benchs()",'salv':"acts.salv()",'map':"shut();town('atlas');acts.map(ATLAS.filter(n=>isOpen(h,n.id)&&!h.done[n.id])[0].id)",'start':"shut();startScreen()",
'fight':"shut();DB.seen=1;DB.sigs={[h.cls]:1};DB.spd=2;fight(mapInfo(h,ATLAS.filter(n=>n.tier==9)[1].id,1,[]))",'fsel':"select(0)",'kept':"uKept(Object.assign({},h.bag.find(x=>x.r==3),{r:4,kp:2,n:KEPT[2].n,b:KEPT[2].b}))"}
async def main():
    sv=subprocess.Popen(['python3','-m','http.server','8799','-d','/home/claude/gravetide'],stdout=-3,stderr=-3); I=[]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); cx=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=DS,has_touch=W<700)
            await cx.add_init_script("if(!localStorage['gravetide.save.v1'])localStorage['gravetide.save.v1']="+json.dumps(open(f'/home/claude/studio/s_{CL}.json').read())); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:600])); pg.on('console',lambda m:print('CON',m.text[:300]) if m.type=='error' and '404' not in m.text else None)
            await pg.goto('http://localhost:8799/index.html',wait_until='domcontentloaded'); await pg.wait_for_function("document.getElementById('load').hidden",timeout=60000)
            for s in S:
                if s=='end':
                    await pg.evaluate("shut();DB.spd=3;DB.seen=1;DB.sigs={[h.cls]:1};fight(mapInfo(h,ATLAS.filter(n=>n.tier==5)[1].id,0,[]));auto=true")
                    for _ in range(300):
                        await pg.wait_for_timeout(300)
                        if await pg.evaluate("!C"): break
                    await pg.wait_for_timeout(700); await pg.screenshot(path=f'n/{W}_end0.png'); I.append(f'n/{W}_end0.png')
                    for _ in range(40):
                        await pg.wait_for_timeout(400)
                        if await pg.evaluate("!!document.querySelector('.hw.st1')"): break
                    await pg.wait_for_timeout(1000)
                elif s=='end2': await pg.evaluate("acts.gp(acts._r.r.choice[0])"); await pg.wait_for_timeout(600)
                elif s!='-':
                    try: await pg.evaluate(J.get(s,s))
                    except Exception as e: print('EV',s,str(e)[:400])
                    await pg.wait_for_timeout(6000 if s=='kept' else 3800 if s=='fight' else 1100)
                n=s if s in J or s in('end','end2') else 'x'; f=f'n/{W}_{n}.png'; await pg.screenshot(path=f); I.append(f); print(await pg.evaluate("[200,400,500,600].map(y=>document.elementsFromPoint(300,y).slice(0,4).map(e=>e.tagName+(e.id?\"#\"+e.id:\"\")+\".\"+e.className).join(\" < \")).join(\"\\n\")"))
            await b.close()
    finally: sv.kill()
    im=[Image.open(f).convert('RGB') for f in I]; k=min(1,(1950/len(im) if len(im)>3 else 700)/im[0].width) if W<700 else min(1,1900/min(2,len(im))/im[0].width); im=[i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS) for i in im]; n=len(im) if W<700 else 2; rows=(len(im)+n-1)//n; s=Image.new('RGB',(im[0].width*min(n,len(im)),im[0].height*rows)); [s.paste(x,(i%n*x.width,i//n*x.height)) for i,x in enumerate(im)]; s.save('n/sheet.png')
asyncio.run(main())

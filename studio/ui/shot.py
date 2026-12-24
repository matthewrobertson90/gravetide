"""shot.py W H scene[,scene] : screenshots into ui/n/<W>_<scene>.png and one contact sheet n/sheet.png"""
import asyncio,json,sys,subprocess
from playwright.async_api import async_playwright
from PIL import Image
W,H=int(sys.argv[1]),int(sys.argv[2]); S=sys.argv[3].split(','); MOCK='--mock' in sys.argv; sys.argv=[a for a in sys.argv if a!='--mock']; CL=sys.argv[4] if len(sys.argv)>4 else 'reaver'; DS=float(sys.argv[5]) if len(sys.argv)>5 else 1.5
J={'-':'0','atlas':"town('atlas')",'gear':"town('gear')",'ugear':"(()=>{const S={13:0,14:0,15:0,16:0,17:0,18:0,19:0,44:0,45:0,46:0,47:0,48:0};for(const u in S){const q=UNIQ[u],it={...makeItem(60,3),u:+u,b:q.b??0,n:q.n,id:9e6+ +u};h.bag.unshift(it);const s=slotsFor(it)[0];if(s&&(+u%2))h.gear[s]=it}changed();town('gear')})()",'uitem':"acts.item(9000014)",'skills':"shut();skT='gems';skG=null;town('skills')",'skhold':"shut();skT='gems';town('skills');acts.skhold(document.querySelector('.pg:not(.no)').dataset.v)",'swap':"shut();town('skills');skG=null;acts.sktab('swap')",'aura':"acts.gemsl('aura')",'tree':"shut();skF='main';selN=null;town('tree')",'node':"shut();town('tree');acts.node(TREE.find(n=>n.t=='notable'&&!h.tree.includes(n.id)&&pathTo(n.id).length<6).id)",'hero':"shut();heT='trade';town('hero')",'nums':"acts.hetab('nums')",'opts':"acts.hetab('opts')",
'item':"town('gear');acts.item(h.bag.find(x=>x.r==3).id)",'rare':"(()=>{const L=[];for(let i=0;i<900;i++)L.push(makeItem(70,2,{kind:['weapon','amulet','gloves','ring'][i%4]}));L.sort((a,b)=>uApp(b).p-uApp(a).p);const it=L[0];it.make=3;IT.mark&&IT.mark(it,2);it.salt=0;h.bag.push(it);h.tinct={cinder:2,pulp:1};h.dust=900;changed();town('gear');acts.item(it.id)})()",'fair':"acts.item(h.bag.find(x=>x.r==2).id)",'great':"shut();uGreat(h.bag[h.bag.length-1])",'gpool':"acts._bench=0;acts.bench();acts.cpick('flux')",'hall':"shut();town('gear')",'low':"uScr().scrollTop=9999",'bench':"shut();town('gear');acts.item(h.bag.find(x=>x.r==2).id);acts.bench();acts.cpick('flux')",'insp':"shut();uInspect(h.bag.find(x=>x.r==3))",'trader':"document.querySelector('#insp')?.remove();acts.trader()",'embers':"acts.benchs()",'salv':"acts.salv()",'map':"shut();town('atlas');acts.map(ATLAS.filter(n=>isOpen(h,n.id)&&!h.done[n.id])[0].id)",'start':"shut();startScreen()",
'fight':"shut();DB.seen=1;DB.sigs={[h.cls]:1};DB.spd=2;fight(mapInfo(h,ATLAS.filter(n=>n.tier==9)[1].id,1,[]))",'inks':"shut();h.inks={tideline2:2,lead1:3,saltstain3:1,lamprey3:2,chorus4:1,hoar2:1};h.skills.main.ink=['tideline3',null,'gilt4','lamprey3',null];skF='main';skG=null;skC=2;skT='inks';town('skills')",'inkh':"acts.inkc(4);acts.inkh('saltstain3')",'fmid':"select(1)",'fink7':"sel=-1;U_CS.clear();$('hand').innerHTML='';C.hand=[['main'],['main','tideline3'],['main','gilt4'],['main','lamprey3'],['second','lead1'],['second','hoar4'],['rite'],['rite']].map(([s,ink],i)=>({s,ink,u:'q'+i}));hand();hud()",'fink':"C.hand.forEach((c,i)=>c.ink=[null,'tideline3','gilt4','lamprey3','saltstain2','lead1'][i%6]);hand();hud()",'more':"acts.rng()",'slate':"V.sig={...V.sig,v:210,pct:34,due:1};uSig();uThreat()",'fsel':"select(0)",'boon':"select(-1);C.offer=BOONS.slice(0,3);uBoons()",'mid':"acts.boon(0);(async()=>{for(let i=0;i<4;i++){C.hand.length&&tryPlay(C.hand.findIndex(c=>C.canPay(c)&&C.K[c.s].kind=='skill'),2,2);await new Promise(r=>setTimeout(r,700))}})()",'gots':"DB.spd=1;uGot({k:'letter',id:LETTERS[2].id,have:2});uGot({k:'chart',id:'m7',tier:9,name:'Rough Shipgrave'});uGot({k:'lure',id:'rip1'});uToll({n:12})",'kept':"uKept(Object.assign({},h.bag.find(x=>x.r==3),{r:4,kp:2,n:KEPT[2].n,b:KEPT[2].b}))"}
def REAL():
    t=open('/home/claude/gravetide/index.html').read()
    return t if 'items.js' in t else t.replace('<script src="engine.js"></script>','<script src="items_data.js"></script><script src="engine.js"></script><script src="items.js"></script>')
async def main():
    sv=subprocess.Popen(['python3','-m','http.server','8799','-d','/home/claude/gravetide'],stdout=-3,stderr=-3); I=[]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); cx=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=DS,has_touch=W<700)
            await cx.add_init_script("if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+json.dumps(open(f'/home/claude/studio/s_{CL}.json').read().replace('"cls"','"gen":5,"cls"'))); pg=await cx.new_page()
            if MOCK: await pg.route('**/index.html',lambda r:asyncio.ensure_future(r.fulfill(body=REAL(),content_type='text/html')))
            if 0: await pg.route('**/ui.js',lambda r:asyncio.ensure_future(r.fulfill(body=open('/home/claude/gravetide/ui.js').read(),content_type='text/javascript')))
            if 1: pg.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:600])); pg.on('console',lambda m:print('CON',m.text[:300]) if m.type=='error' and '404' not in m.text else None)
            await pg.goto('http://localhost:8799/index.html',wait_until='domcontentloaded'); await pg.wait_for_function("document.getElementById('load').hidden",timeout=60000)
            for s in S:
                if s=='haul2': await pg.evaluate("""(()=>{shut();DB.spd=3;DB.seen=1;DB.sigs={[h.cls]:1};const st=settle;settle=(H,C)=>{const L=LETTERS;C.got.letters={[L[2].id]:1,[L[5].id]:2};C.got.lures={post3:1,rip1:2};C.got.glass=7;C.got.keys={g1:1,rip:1};C.got.charts.push({id:9e5,cid:'m7',t:9,r:2,m:[1,2],q:0,cor:0},{id:9e5+1,cid:'m9',t:5,r:0,m:[],q:0,cor:0});C.cur.zenith=1;settle=st;return st(H,C)};fight(mapInfo(h,ATLAS.filter(n=>n.tier==5)[1].id,0,[]));C.offer=null;C.over='won';C.ev=[];F.q=[];const it={...h.bag.find(x=>x.r==3),id:777};C.loot.push(it,makeItem(40,2),makeItem(40,2),makeItem(40,1));ended=true;finish()})()"""); await pg.wait_for_timeout(9000)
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
                elif s not in('-','haul2'):
                    try: await pg.evaluate(J.get(s,s))
                    except Exception as e: print('EV',s,str(e)[:400])
                    await pg.wait_for_timeout(6000 if s=='kept' else 3800 if s in('fight','mid') else 250 if s=='gots' else 1700 if W>700 else 1100)
                n=s if s in J or s in('end','end2','haul2') else 'x'; f=f'n/{W}_{n}.png'; await pg.screenshot(path=f); I.append(f)
            await b.close()
    finally: sv.kill()
    im=[Image.open(f).convert('RGB') for f in I]; k=min(1,(1950/min(5,len(im)) if len(im)>3 else 700)/im[0].width) if W<700 else min(1,1900/min(2,len(im))/im[0].width); im=[i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS) for i in im]; n=min(5,len(im)) if W<700 else 2; rows=(len(im)+n-1)//n; s=Image.new('RGB',(im[0].width*min(n,len(im)),im[0].height*rows)); [s.paste(x,(i%n*x.width,i//n*x.height)) for i,x in enumerate(im)]; s.save('n/sheet.png')
asyncio.run(main())

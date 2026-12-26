"""python3 tests/migrate.py [part of a name] [--old DIR]   The reset: characters of an earlier generation of the game (SAVE_GEN in engine.js) open as one sheet, never as an error or half a character.
tests/saves21/saves.json.gz holds characters written by the live 1.0, 2.0 and 2.1; studio/harbour/*.json some from 3.x and 4.0. All of them must open into the sheet, once, then a new character is made and walks into the harbour, with a reload at every step.
--old DIR   a copy of the live 4.0 page (for f in its files: git show origin/main:FILE > DIR/FILE, assets linked). It is served from the same address, so it shares the browser's storage as a real old tab would.
SITE=DIR    test this copy of the game instead of the tree. How it works: studio/front/RESET.md. Never touches the live project: a page on this computer has no accounts (tests/account.mjs does those)."""
import asyncio,copy,glob,gzip,http.server,json,os,re,sys,threading,time
from playwright.async_api import async_playwright
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A=sys.argv[1:]; OLD=A.pop(A.index('--old')+1) if '--old' in A else None; ONLY=next((a for a in A if a!='--old'),''); SITE=os.environ.get('SITE',G); PORT=8821; U=f'http://localhost:{PORT}/'
V1='gravetide.save.v1'; V5='gravetide.save.v'+re.search(r'const SAVE_GEN = (\d+)',open(SITE+'/engine.js').read())[1]; GEN=int(V5.rsplit('v',1)[1])
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p): p=p.split('?')[0].lstrip('/'); return os.path.join(OLD or SITE,p[4:]) if p.startswith('old/') else os.path.join(SITE,p[4:] if p.startswith('new/') else p)
    def log_message(s,*a): pass
bad=n=0; errs=[]
def ok(c,what,x=''):
    global bad,n; n+=1
    if not c: bad+=1; print('  BAD ',what,str(x)[:400],flush=True)
    return c
def quiet(L):
    r=errs[:]; errs.clear(); ok(not r,'page error '+L,r[:2])
SHEET="!$('ov').hidden&&$('sheet').classList.contains('news')"
async def main():
    sv=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),H); threading.Thread(target=sv.serve_forever,daemon=True).start(); t0=time.time()
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        async def ctx(store={},blank=False):
            cx=await b.new_context(viewport={'width':390,'height':780},has_touch=True,reduced_motion='reduce')
            pg=await cx.new_page(); await pg.route('**/blank',lambda r:r.fulfill(body='<p>',content_type='text/html')); await pg.goto(U+'blank'); await pg.evaluate('o=>{for(const k in o)localStorage[k]=o[k]}',store); await pg.close(); return cx
        async def tab(cx,where='new/',js=None):
            pg=await cx.new_page(); pg.on('pageerror',lambda e:errs.append((e.stack or str(e))[:400])); pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and '404' not in m.text else None)
            if js: await pg.route('**/engine.js*',js)
            await pg.goto(U+where+'index.html',wait_until='domcontentloaded'); await up(pg); return pg
        async def up(pg): await pg.wait_for_function("document.getElementById('load').hidden",timeout=90000); await pg.wait_for_timeout(700)
        async def again(pg): await pg.reload(wait_until='domcontentloaded'); await up(pg)
        async def make(pg,cls,name): # through the real screens, from the choice of a class
            await pg.wait_for_function("$('start').dataset.s==='create'"); await pg.evaluate(f"acts.pickc('{cls}')"); await pg.fill('#fnm',name); await pg.click('form[data-f=name] .go'); await pg.wait_for_function("!!document.querySelector('#gopen')||!$('town').hidden",timeout=60000)
            if await pg.evaluate("!!document.querySelector('#gopen')"): await pg.click('#gopen [data-a=gdvet]')
            await up(pg); await pg.wait_for_function("!$('town').hidden&&h&&!C",timeout=60000)
        S={k:s['save'] for k,s in json.loads(gzip.open(G+'/tests/saves21/saves.json.gz').read()).items()}
        for f in sorted(glob.glob(G+'/studio/harbour/*.json')):
            d=json.loads(open(f).read())
            if isinstance(d,dict) and d.get('heroes') and all(h.get('gen')!=GEN for h in d['heroes']): S['harbour/'+os.path.basename(f)[:-5]]=json.dumps(d)
        L={k:v for k,v in S.items() if ONLY in k}
        # ---- every old save: the sheet, who is on it, settings kept, the old drawer untouched
        print('every old save',f'{time.time()-t0:.0f} s',flush=True)
        cx=await ctx(); pg=await tab(cx); quiet('empty browser'); ok(not await pg.evaluate(SHEET) and await pg.is_visible('[data-a=begin]'),'a new player sees no sheet')
        for i,(k,s) in enumerate(L.items()):
            d=json.loads(s); d.update({'snd':i%2>0,'mus':i%3>0,'spd':1+i%3,'gfx':['auto','low','high'][i%3],'hap':i%2<1,'gdone':1,'seen':1}); s=json.dumps(d); await pg.evaluate("([a,s])=>{removeEventListener('pagehide',uSendOff);localStorage.clear();localStorage[a]=s}",[V1,s]); await again(pg)
            r=await pg.evaluate("({sheet:"+SHEET+",text:$('sheet').innerText,old:DB.old,n:DB.heroes.length,h:!!h,set:[DB.snd,DB.mus!==false,DB.spd,DB.gfx,DB.hap],learnt:DB.gdone||DB.seen||0,raw:localStorage['"+V1+"'],x:!!document.querySelector('#sheet .x')})"); W=d['heroes']
            ok(r['sheet'] and not r['x'] and r['n']==0 and not r['h'],k+': the sheet, and nobody half loaded',r); ok(len(r['old'])==len(W) and sorted(x['l'] for x in r['old'])==sorted(int(x['lvl']) for x in W),k+': everybody on it, at their level',r['old']); ok(r['set']==[d['snd'],d['mus'],d['spd'],d['gfx'],d['hap']],k+': settings kept',r['set']); ok(not r['learnt'],k+': lessons start afresh'); ok(r['raw']==s,k+': the old save is untouched')
            for x in W: ok(not x.get('depth') or 'Floor %d'%(16+x['depth']) in r['text'],k+': deepest place',r['text'][:200]); 
            quiet(k)
        print(f'{len(L)} old saves opened, {time.time()-t0:.0f} s',flush=True); await cx.close()
        # ---- damaged ones: no error, no lock-out
        print('damaged ones',f'{time.time()-t0:.0f} s',flush=True)
        one=json.loads(S['harbour/late'] if 'harbour/late' in S else next(iter(S.values()))); one['snd']=False
        for k,s in {'cut short':json.dumps(one)[:900],'not json':'hello','null heroes':'{"heroes":[null,5,"x",{"cls":"gone"},{"cls":"pyre"},{"cls":"storm","name":"<img src=x onerror=boom()>","lvl":"9","done":7,"log":3,"st":null}]}','empty':'{"heroes":[]}','array':'[]','number':'7'}.items():
            cx=await ctx({V1:s}); pg=await tab(cx); r=await pg.evaluate("[("+SHEET+"),(DB.old||[]).length,DB.heroes.length,!!document.querySelector('#sheet img[src=x]')]"); ok(r[0]==(k=='null heroes') and r[1]==(3 if k=='null heroes' else 0) and not r[2] and not r[3],'damaged, '+k,r)
            if r[0]: await pg.click('[data-a=newsgo]')
            else: await pg.click('[data-a=begin]')
            await pg.wait_for_function("$('start').dataset.s==='create'"); quiet('damaged '+k); await cx.close()
        # ---- the whole way, by the buttons, with a reload at every step
        print('the whole way',f'{time.time()-t0:.0f} s',flush=True)
        for k,cls in list(zip([x for x in ('fresh','mid','late') if any(x in q for q in S)] or [''],('pyre','binder','stalker'))):
            k=next(q for q in S if k in q); s=S[k]; cx=await ctx({V1:s}); pg=await tab(cx); ok(await pg.evaluate(SHEET),k+': sheet'); await pg.keyboard.press('Escape'); await pg.mouse.click(195,8); ok(await pg.evaluate(SHEET),'it waits for its button'); await again(pg); ok(await pg.evaluate(SHEET),'reloaded before reading it: still there')
            await pg.click('[data-a=newsgo]'); await pg.wait_for_function("$('start').dataset.s==='create'&&$('ov').hidden"); await again(pg); ok(not await pg.evaluate(SHEET),'never shown twice'); await pg.click('[data-a=begin]'); await make(pg,cls,'New One'); ok(await pg.evaluate("h.name==='New One'&&h.lvl===1&&h.gen===SAVE_GEN&&DB.heroes.length===1&&!h.pending"),'in the harbour',await pg.evaluate("[h.name,h.lvl,DB.heroes.length]"))
            await pg.evaluate("h.st.maps>=0&&(h.dust=77,save())"); await again(pg); r=await pg.evaluate("[("+SHEET+"),DB.heroes.map(x=>x.name).join(),h&&h.dust,!!document.querySelector('[data-a=fplay]')]"); ok(r==[False,'New One',77,True],'after a reload: Continue',r); await pg.click('[data-a=fplay]'); await pg.wait_for_function("!$('town').hidden",timeout=60000)
            for t in ('gear','skills','tree','hero','atlas'): await pg.evaluate(f"town('{t}')"); await pg.wait_for_timeout(80)
            # the list in the menu
            await pg.evaluate('shut();acts.menu()'); await pg.click('#sheet [data-a=settings]'); await pg.click('#sheet [data-a=olds]'); ok(await pg.evaluate("document.querySelectorAll('#sheet .olds li').length===DB.old.length&&DB.old.length>0"),'the old names in Settings'); await pg.click('#sheet .x'); ok(await pg.evaluate(f"localStorage['{V1}']")==s,'the old save is untouched to the end'); quiet('the whole way, '+k)
            # an old code pasted in
            code=await pg.evaluate("s=>btoa(unescape(encodeURIComponent(s)))",S[list(S)[-1]]); await pg.evaluate("acts.codes()"); await pg.fill('#code',code); await pg.click('#sheet [data-a=load]'); ok('before the game was rebuilt' in await pg.inner_text('#codee') and await pg.evaluate("DB.heroes.length")==1,'an old save code says why'); quiet('old code'); await cx.close()
        # ---- two new tabs
        print('two new tabs',f'{time.time()-t0:.0f} s',flush=True)
        cx=await ctx({V1:json.dumps(one)}); a=await tab(cx); c=await tab(cx); await a.click('[data-a=newsgo]'); await make(a,'pyre','Tab One'); await c.click('[data-a=newsgo]'); r=await c.evaluate("DB.heroes.map(x=>x.name).join()"); ok(r=='Tab One','the second tab knows what the first one made',r); await c.evaluate("shut();acts.newh()"); await make(c,'storm','Tab Two'); await a.evaluate("h.dust=5;save(1)"); await c.evaluate("h.dust=6;save(1)"); r=await c.evaluate(f"JSON.parse(localStorage['{V5}']).heroes.map(x=>x.name+x.dust).sort().join()"); ok(r=='Tab One5,Tab Two6','both are kept',r); await a.evaluate("acts.quit();acts.slotgo(DB.heroes.findIndex(x=>x.name==='Tab One'))"); await c.evaluate("h.dust=8;save(1)"); r=await c.evaluate(f"JSON.parse(localStorage['{V5}']).heroes.map(x=>x.name+x.dust).join()"); ok(r=='Tab Two8','deleted in one stays deleted in the other',r); quiet('two tabs'); await cx.close()
        # ---- a page still running 4.0 beside it
        print('a page still running 4.0 beside it',f'{time.time()-t0:.0f} s',flush=True)
        if OLD:
            cx=await ctx({V1:json.dumps(one)}); o=await tab(cx,'old/'); errs.clear(); await o.evaluate("FRONT.play(0)"); await o.wait_for_function("!$('town').hidden"); a=await tab(cx); ok(await a.evaluate(SHEET),'the new page beside it: the sheet'); await a.click('[data-a=newsgo]'); await make(a,'reaver','Brand New'); mine=await a.evaluate(f"localStorage['{V5}']")
            await o.evaluate("h.dust=4321;h.lvl=Math.min(100,h.lvl+1);DB.spd=3;save(1);acts.quit&&FRONT.title()"); ok(json.loads(await a.evaluate(f"localStorage['{V1}']"))['heroes'][0]['dust']==4321,'the old tab saves to its own drawer'); ok(await a.evaluate(f"localStorage['{V5}']")==mine,'and not to the new one'); await again(a); ok(await a.evaluate("DB.heroes.length===1&&h.name==='Brand New'&&!("+SHEET+")"),'the new character is still there, and no second sheet')
            await a.evaluate("h.dust=9;save(1)"); errs.clear(); await again(o); r=await o.evaluate("[DB.heroes.length,h&&h.dust]"); ok(r==[len(one['heroes']),4321],'a cached 4.0 page after it still opens its own',r); await o.evaluate("FRONT.play(0);town('gear');save(1)"); ok(await a.evaluate(f"JSON.parse(localStorage['{V5}']).heroes[0].dust")==9,'and still leaves the new one alone'); quiet('beside 4.0'); await cx.close()
            # a character born in 4.0 itself, half-way through a map, with a setup and a market
            cx=await ctx(); o=await tab(cx,'old/'); await o.evaluate("(()=>{const x=newHero('storm');x.name='From Four';x.hid=uHid();DB.heroes.push(x);h=x;DB.cur=0;DB.seen=1;DB.spd=2;x.st.maps=6;x.done.m0=x.done.m3=1;x.courses=[{n:'A',cid:'m0',lures:[]}];town('atlas');EG.offers&&EG.offers(x);fight(mapInfo(h,'m0',0,[]));C.loot.push(makeItem(5,2));pend()})()"); await o.wait_for_timeout(500); ok(await o.evaluate("!!JSON.parse(localStorage[KEY]).heroes[0].pending"),'left in the middle of a map in 4.0'); errs.clear(); a=await tab(cx); r=await a.evaluate("[("+SHEET+"),$('sheet').innerText,DB.spd]"); ok(r[0] and 'From Four' in r[1] and 'Tier 2' in r[1] and r[2]==2,'4.0, in the middle of a map: the sheet',r); await o.evaluate("dispatchEvent(new Event('pagehide'))"); await a.click('[data-a=newsgo]'); await make(a,'storm','After Four'); ok(await a.evaluate("!h.pending&&!C&&h.st.maps===0"),'nothing of the old map comes along'); quiet('from 4.0'); await cx.close()
        # ---- the next reset: raise the number, and this generation is remembered in the same way
        print('the next reset',f'{time.time()-t0:.0f} s',flush=True)
        cx=await ctx({V1:json.dumps(one)}); a=await tab(cx); await a.click('[data-a=newsgo]'); await make(a,'pyre','Five'); await a.close(); body=open(SITE+'/engine.js').read().replace(f'const SAVE_GEN = {GEN};',f'const SAVE_GEN = {GEN+1};'); a=await tab(cx,'new/',lambda r:r.fulfill(body=body,content_type='text/javascript')); ok(await a.evaluate("("+SHEET+")&&DB.heroes.length===0&&DB.old.some(x=>x.n==='Five')&&DB.old.length>1"),'the next reset needs only the number'); await a.click('[data-a=newsgo]'); await make(a,'pyre','Six'); quiet('next reset'); await cx.close()
        # ---- today's save, damaged at random: opened, and every screen drawn
        print("today's save",f'{time.time()-t0:.0f} s',flush=True)
        cx=await ctx(); pg=await tab(cx); await pg.evaluate(r"""()=>{const late=JSON.parse(ARG).heroes[0],junk=[null,'nope',-1,1e99,{},[],[null],'__proto__',{a:'nope'}];window.FZ=i=>{let z=11+i*7919;const R=()=>(z=z*16807%2147483647)/2147483647;for(let q=0;q<9;q++)R();const did=[],walk=(o,d=0,p='')=>{const K=Object.keys(o);if(!K.length)return;const k=K[Math.floor(R()*K.length)];if(['cls','gen'].includes(k)&&!d)return;if(d<4&&o[k]&&typeof o[k]==='object'&&R()<.8)return walk(o[k],d+1,p+'.'+k);did.push(p+'.'+k);if(R()<.3)delete o[k];else o[k]=junk[Math.floor(R()*junk.length)]};
          const cls=Object.keys(CLASSES)[i%5],x=i%2?Object.assign(newHero(cls),{lvl:60,st:late.st,charts:late.charts,ledger:late.ledger,letters:late.letters,lures:late.lures,market:late.market,log:late.log,plans:late.plans,courses:late.courses,done:late.done}):newHero(cls);for(let k=0;k<8;k++)x.bag.push(makeItem(20,k%3));let y=JSON.parse(JSON.stringify(x));y.skills.main.s[0]='gone';y.gems.gone=3;y.bag.push({b:99,il:3},{b:1,il:5,r:3,u:9999},{b:1,il:5,r:1,mods:[{a:'gone',v:4}]});y.tree.push(99999);y.charts.push({cid:'gone',t:3});for(let k=0;k<4;k++)walk(y);window.FZY=y=JSON.parse(JSON.stringify(y));let at='mend';try{const d=mend({heroes:[y]});if(!d||d.heroes.length!==1)return [i,'lost',did];DB.heroes=d.heroes;h=d.heroes[0];uBase();P0=null;cache.clear();for(at of ['atlas','gear','skills','tree','hero'])town(at);at='fight';new Combat(h,mapInfo(h,'m0',0,[]));return 0}catch(e){return [i,at,did.join(' '),String(e.stack).slice(0,260)]}}}""".replace('ARG',json.dumps(json.dumps(one)))); r=[]
        for i in range(int(os.environ.get('FUZZ',40))):
            try: v=await asyncio.wait_for(pg.evaluate('i=>FZ(i)',i),40)
            except asyncio.TimeoutError: r.append([i,'hangs']); break
            if v: r.append(v)
        ok(not r,f'{len(r)} damaged saves of today did not open'); 
        for x in r[:14]: print('      ',x)
        errs.clear(); await cx.close(); await b.close()
    print(f'{n} checks, {bad} failed, {time.time()-t0:.0f} s'); sys.exit(1 if bad else 0)
asyncio.run(main())

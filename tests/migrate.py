"""python3 tests/migrate.py [part of a name]   Old characters in today's game: nothing lost, nothing hidden again, same strength, and each plays a fight and a haul.
tests/saves21/saves.json.gz holds characters written by the live 2.1 (and some from 1.0 and 2.0), each with what 2.1 showed on every screen and the strength it worked out ('open': how 2.1 itself opened an older one).
A new release that changes any of this on purpose says so in OK below. --old DIR also opens today's saves in an older copy of the game (git worktree add DIR <commit>), as a phone with an old page would."""
import asyncio,gzip,json,os,random,subprocess,sys,time
from playwright.async_api import async_playwright
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A=sys.argv[1:]; OLD=A.pop(A.index('--old')+1) if '--old' in A else None; ONLY=next((a for a in A if a!='--old'),'')
# buttons of 2.1 that are gone on purpose, and where the same thing is now
OK={'swing':'the practice swing is a picture now','gnext':'the Next line keeps quiet while a lesson points','sugtree':'one of two texts','tgoal':'one of two texts','tgoalset':'one of two texts','sugtake':'one of two texts','wearall':'only when something in the bag is better','salv':'only when there is something to sell','twhole':'the small map, only while zoomed in','kw':'words explained in a text','sugsup':'only when there is a better gem'}
MAY={'hist','jr','jr0','pick','rec','ui','hid','name','born','log','played','eg','moor','tv'} # may be added to a character that has none, never changed
OWN={'ui','gd','hb','at','last','market'} # the game keeps these to itself, and each has its own check where it matters. Everything else must be the same
LITE="(()=>{DB.snd=false;DB.mus=false;const d=Field.prototype.draw;Field.prototype.draw=function(a,b){this.__n=(this.__n||0)+1;if(this.__n%20===1)return d.call(this,a,b)}})()"
JS=r"""(()=>{const z=t=>new Promise(r=>setTimeout(r,t)),see=e=>{if(!e||!e.offsetWidth)return false;for(let p=e;p&&p.nodeType===1;p=p.parentElement){const s=getComputedStyle(p);if(s.visibility==='hidden'||s.display==='none'||+s.opacity===0)return false}return true};
const vis=()=>[...document.querySelectorAll('#town [data-a],#sheet [data-a]')].filter(see).map(e=>e.dataset.a+(['tab','hbat','hbgo','hbflag','sktab','drw'].includes(e.dataset.a)||e.closest('.flags')?':'+(e.dataset.v||''):''));
window.T={
 load(s){if(C){C=null;F?.stop()}h=null;try{shut()}catch(e){}localStorage[KEY]=s;DB=uRead(KEY);DB.snd=DB.mus=false;uBase();const x=JSON.stringify(DB.heroes);boot2();return x},
 async walk(){const o={},add=(k,L)=>o[k]=[...new Set([...(o[k]||[]),...L])];FRONT.play(0);await z(160);if(!$('ov').hidden&&!$('ov').dataset.lock)shut();h.ui={gr:1,sk:1,it:1,hl:1};
  for(const t of ['atlas','gear','skills','tree','hero']){if(t!=='atlas'&&!see(document.querySelector(`#nav [data-v=${t}]`)))continue;town(t);await z(60);add(t,vis());
   if(t==='gear'&&document.querySelector('#main [data-a=item]')){document.querySelector('#main [data-a=item]').click();await z(40);add('item',vis());shut()}
   if(t==='skills')for(const b of ['inks','gems']){const m=document.querySelector(`[data-a=sktab][data-v=${b}]`);if(see(m)){m.click();await z(40);add(b==='inks'?'inks':'skills',vis())}}
   if(t==='atlas'){const m=document.querySelector('[data-a=hbprep]');if(see(m)){m.click();await z(80);add('atlas',vis());HB.S.dr=null;town('atlas');await z(40)}}}
  town('atlas');await z(80);const at=[];for(const f of ['sea','post','market','ledger']){const b=document.querySelector(`.flags [data-v=${f}]`);if(see(b)){b.click();await z(90);if(HB.S.at===f)at.push('at_'+f);document.querySelector('.flags [data-v=slip]')?.click();await z(40)}}
  return {o,at,guide:GUIDE.cur(),gd:h.gd}},
 strength:()=>({pow:[power(h).dmg,power(h).tough],hands:IT.practice(h).map(x=>[x.slot,x.hit])}),
 // a chart from the case, played by the autopilot without drawing, then the real haul screen
 async run(){town('atlas');const C0=h.charts.filter(c=>ATL[c.cid]&&!ATL[c.cid].g).sort((a,b)=>h.lvl>9&&(ATL[b.cid].boss>9)-(ATL[a.cid].boss>9)||a.t-b.t),c=C0[0]||EG.freeRun?.(h)||h.charts[0],n=h.st.maps,b0=h.bag.length,sal=h.dust;const M=EG.launch(h,{chart:c,lures:[]});if(!M)return {why:EG.why,c};
  fight(M);auto=false;await z(150);let g=0;C.life=C.D.life;while(C&&!C.over&&g++<6000){C.life=C.D.life;C.portals=3;if(C.offerFog)C.takeFog(false);else if(C.offer)C.takeBoon(0);else C.autoStep();C.ev=[]}const won=C.over,bs=C.map.boss,ch=C.ents.size;F.q&&(F.q.length=0);if(!ended){ended=true;finish()}await z(250);try{uSkip()}catch(e){}document.querySelector('#keptm')?.remove();document.querySelector('#uni')?.remove();acts._end?.();const haul=$('sheet').classList.contains('uhaul'),txt=$('sheet').innerText.slice(0,60);
  document.querySelector('#sheet .pick button')?.click();document.querySelector('#sheet [data-a=gdon],#sheet [data-a=done]')?.click();await z(150);return {won,haul,town:!$('town').hidden,maps:h.st.maps-n,turns:g,boss:BOSSES[bs]?.n,txt,s:h.gd.s}},
 again(){save(1);const a=JSON.stringify(h),d=uRead(KEY);return [a,JSON.stringify(d.heroes[0])]},
 // every place can still be reached and has a boss; everything that names a boss or a place finds it
 ids(){const bad=[],setups=[];for(const n of ATLAS)if(!BOSSES[n.boss]||!BOSSES[n.boss].u?.every(u=>UNIQ[u]))bad.push('boss of '+n.id);for(const l of LETTERS){const s=[].concat(l.src||[]);for(const k of s)if(typeof k==='string'&&/^m\d+$/.test(k)&&!ATL[k])bad.push('letter '+l.id+' from '+k)}
  for(const c of h.charts){const i=EG.chartInfo?EG.chartInfo(h,c,[]):1;if(!i)bad.push('chart '+c.cid);}h.courses.forEach((c,i)=>{const n=h.charts.length,L=JSON.stringify([h.charts,h.lures,h.cur,h.dust,h.log,h.plan]),r=EG.runCourse(h,i);if(!r||!(r.ok||r.missing.length))bad.push('setup '+c.n+' '+JSON.stringify(r).slice(0,80));setups.push(c.n+': '+(r?.ok?'runs':'needs '+r?.missing?.map(m=>m.text).join(' and ')));[h.charts,h.lures,h.cur,h.dust,h.log,h.plan]=JSON.parse(L)});for(const c of h.courses){const i=(ATL[c.cid]||{}).boss;if(!BOSSES[i])bad.push('setup boss '+c.n)}const src=new Set(BOSSES.flatMap(b=>b?.u||[]));return {bad,setups,src:src.size}}
}})()"""
def diff(a,b,p=''):
    if isinstance(a,dict) and isinstance(b,dict): return [x for k in {**a,**b} for x in ([] if not p and (k in OWN or k in MAY and k not in a) else [(p+'.'+k,'nothing',b[k])] if k not in a else [(p+'.'+k,a[k],'lost')] if k not in b else diff(a[k],b[k],p+'.'+k))]
    if isinstance(a,list) and isinstance(b,list) and p.endswith('.ink') and len(b)>=len(a) and b[:len(a)]==a and not any(b[len(a):]): return []   # empty ink places
    if isinstance(a,list) and isinstance(b,list): return [(p,f'{len(a)} long',f'{len(b)} long')] if len(a)!=len(b) else [x for i in range(len(a)) for x in diff(a[i],b[i],f'{p}[{i}]')]
    return [] if a==b and type(a)==type(b) or isinstance(a,(int,float)) and isinstance(b,(int,float)) and a==b else [(p,a,b)]
# a map in progress in the first session gives its chart back, and what had dropped is handed over
TEAM='deckhand bell dog powder lamp gunner net diver captain echo rebound yard wire brittle trail pileon roll orders pincer surefeet runstart nearmiss crossed third empty deep'.split()
def fair(d,h):
    p,a,b=d
    if p.startswith(('.nodes.','.inks.','.tinct.')) and a in (None,0) and b=='lost': return True # empty entries are swept
    if p in ('.gd','.pending') : return True
    if a=='nothing' and p.count('.')==1 and b in ({},[],None,0,1): return True                 # a field this character never had, at its beginning
    if a=='nothing' and p in ('.skills.crew','.skills.kn'): return True                             # 4.0 gives everybody the crew and knacks their level has earned
    if a=='nothing' and b==1 and p.startswith('.gems.') and p.split('.')[2] in TEAM: return True
    return False
async def game(b,root,errs):
    port=9900+random.randrange(90); sv=subprocess.Popen(['python3','-m','http.server',str(port),'-d',root],stdout=-3,stderr=-3); cx=await b.new_context(viewport={'width':390,'height':780},has_touch=True,reduced_motion='reduce'); pg=await cx.new_page(); pg.on('pageerror',lambda e:errs.append((e.stack or str(e))[:300])); pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and '404' not in m.text else None)
    for _ in range(50):
        try: await pg.goto(f'http://localhost:{port}/index.html',wait_until='domcontentloaded'); break
        except Exception: await asyncio.sleep(.2)
    await pg.wait_for_function("$('load').hidden",timeout=90000); await pg.evaluate(LITE); await pg.evaluate(JS); return sv,pg
async def main():
    S=json.loads(gzip.open(G+'/tests/saves21/saves.json.gz').read()); t0=time.time(); bad=0; errs=[]; now={}; svs=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        try:
            sv,pg=await game(b,G,errs); svs.append(sv); ev=pg.evaluate
            for k,s in S.items():
                if ONLY not in k: continue
                W=[]; say=[]; errs.clear()
                try:
                    h0=json.loads(s['save'])['heroes'][0]; h1=json.loads(await ev('s=>T.load(s)',s['save']))[0]
                    W+=[f'changed on opening {d[0]}: {str(d[1])[:40]} -> {str(d[2])[:40]}' for d in diff(s.get('open') or h0,h1) if not fair(d,h0) and not('open' in s and (d[0].endswith('.id') or d[0].startswith('.jr0')))][:6] # one from before 2.1 is held against what 2.1 made of it
                    if h0.get('gems') and set(h0['gems'])-set(h1['gems']): W.append('gems lost')
                    w=await ev('T.walk()'); every=set(sum(w['o'].values(),[]))
                    for t,L in s['see'].items():
                        if t not in w['o'] and t not in('inks','item'): W.append('screen hidden again: '+t); continue
                        m=[x for x in L if x[0] not in'#.' and x not in every and x.split(':')[0] not in OK and not(x=='tab:atlas' and not w['gd']['s'])]
                        if m: W.append(f'hidden again on {t}: '+' '.join(m))
                    W+=['place hidden again: '+a for a in s['places'] if a not in w['at']]
                    q=await ev('T.strength()')
                    near=lambda a,b:abs(a-b)<=1e-9*max(1,abs(a))
                    if not near(s['pow'][0],q['pow'][0]) or not .55<q['pow'][1]/s['pow'][1]<1.1 or [x[0] for x in s['hands']]!=[x[0] for x in q['hands']] or not all(near(x[1],y[1]) for x,y in zip(s['hands'],q['hands'])): W.append(f"strength {s['pow']} -> {q['pow']}")
                    if h0.get('pending') and len(h0['pending']['loot']) and await ev('h.pending'): W.append('loot of the last map not handed over')
                    m=(h0.get('gd') or {}).get('m')
                    if m and not await ev('i=>h.charts.some(c=>c.id===i)',m['c']['id']): W.append('the chart being played is gone')
                    i=await ev('T.ids()'); W+=i['bad']; say=i['setups']; r=await ev('T.run()')
                    if not(r.get('won')=='won' and r['haul'] and r['town'] and r['maps']==1): W.append('a fight and a haul: '+json.dumps(r))
                    x,y=map(json.loads,await ev('T.again()')); W+=[f'saved and read again {d[0]}' for d in diff(x,y) if not(d[1] is None and d[2]=='lost') and d[0]!='.played'][:4]; now[k]=await ev('localStorage[KEY]')
                    if 'kindle' not in x['cur']: W.append('embers')
                    size=len(json.dumps(x))
                except Exception as e: W.append('stopped: '+str(e)[:400]); r={}; w={}; size=0
                W+=errs[:3]; bad+=bool(W); print(('BAD ' if W else 'ok  ')+f"{k:16} level {h0['lvl']:3} {size//1000:3} kB  lessons {(h0.get('gd') or {}).get('s','-')} -> {(w.get('gd') or {}).get('s','-')}  boss {r.get('boss')}{'  setups '+', '.join(say) if say else ''}"+''.join('\n       '+x for x in W),flush=True)
            if OLD:
                await pg.context.close(); errs2=[]; sv,pg=await game(b,OLD,errs2); svs.append(sv); ev=pg.evaluate; n=0
                for k,s in now.items():
                    errs2.clear(); W=[]
                    try: h0=json.loads(s)['heroes'][0]; h1=json.loads(await ev('s=>T.load(s)',s))[0]; W=[f'{d[0]}: {str(d[1])[:40]} -> {str(d[2])[:40]}' for d in diff(h0,h1) if not fair(d,h0)][:4]; w=await ev('T.walk()'); r=await ev('T.run()'); W+=[] if r.get('won')=='won' else [json.dumps(r)]; W+=[] if (w['gd'].get('m') or None)==(h0['gd'].get('m') or None) or not h0['gd'].get('m') else ['map in progress forgotten']; back=await ev('T.again()[0]'); h2=json.loads(await pg.evaluate('()=>1') and back); W+=[] if h2['gd']['s']>=h0['gd']['s'] and h2['gd'].get('w')==h0['gd'].get('w') else [f"lessons {h0['gd']['s']} -> {h2['gd']['s']}"]
                    except Exception as e: W.append('stopped: '+str(e)[:300])
                    W+=errs2[:2]; bad+=bool(W); n+=not W
                    if W: print('BAD  in the old page',k,W)
                print(n,'of',len(now),"of today's saves open, play and save in the old page")
        finally:
            for s in svs: s.kill()
            await b.close()
    print(f'{len(now)} characters, {bad} failed, {time.time()-t0:.0f} s'); sys.exit(1 if bad else 0)
asyncio.run(main())

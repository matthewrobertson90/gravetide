"""The open shore, the three aims and the way down in a real browser: goes there through the screens, plays, closes the page in between, and looks for errors, broken words and a picture that does not agree with the rules.
python3 tests/places.py [690x735] [out folder] [shore, aims or down]"""
import asyncio,json,sys,os,subprocess
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SZ=sys.argv[1] if len(sys.argv)>1 else '690x735'; OUT=sys.argv[2] if len(sys.argv)>2 else '/tmp/places'; W,H=map(int,SZ.split('x')); PORT=int(os.environ.get('GP','8140'))
from playwright.async_api import async_playwright
os.makedirs(OUT,exist_ok=True); save=f'{OUT}/hero.json'; subprocess.run(['node',ROOT+'/studio/ten/tools/mkcold.js',save,'yard','10'],check=True,stdout=subprocess.DEVNULL)
bad=[]; n=0; AIM=('strip','run','hold'); PART=sys.argv[3] if len(sys.argv)>3 else '' # shore, aims or down: only that
def ok(c,m):
    global n; n+=1
    if not c: bad.append(m); print('BAD',m)
    return c
BOT="""()=>{ // one act of somebody not very clever, through the same functions as a finger
 const S=C.S,A=FIGHT.A; if(A.busy||S.over||C.ask)return 'wait'; if(S.quiet){if(S.w.open&&!uShr.dest(C)){const L=[...document.querySelectorAll('.g-rows .g-row[data-g^="p:t"]')];if(!document.querySelector('.g-ask').hidden){document.querySelector('.g-ask').hidden=true}(L[1]||L[0]||document.querySelector('.g-on'))?.click();if(!L.length){const t=OPEN.targets(C,9)[0];t&&uShr.press(C,`t:${t.y},${t.c}`)}return 'choose'}FIGHT.press('on');return 'walk'} if(S.me.hp<S.me.max*.4&&!S.drank&&S.fl){FIGHT.act(R=>R.drink());return 'drink'}
 let b=null,bv=0;for(let i=0;i<S.hand.length;i++)for(const a of FT.aims(S,i)){const N=FT.copy(S);FT.play(N,i,a);const v=FT.diff(S,N).reduce((s,x)=>s+(x.side==='foe'?x.d+(x.dead?40:0):0),0)+(N.me.g-S.me.g)*.8;if(v>bv){bv=v;b=[S.hand[i].u,a]}} if(b){FIGHT.playCard(b[0],b[1]);return 'card'} FIGHT.endTurn();return 'end'}"""
CHECK="""()=>{ const S=C?.S; if(!S||$('fight').hidden)return ''; const t=$('fight').innerText; if(/undefined|NaN|\\[object/.test(t))return 'words: '+t.match(/.{0,40}(undefined|NaN|\\[object).{0,20}/)[0]; if(FIGHT.A.busy||S.over)return ''; if(F.top!==S.top||(F.left||0)!==S.col)return 'window '+[F.top,S.top,F.left,S.col]; for(const u of [S.me,...S.foes.filter(e=>e.hp>0&&FT.on(S,e.y,e.c))]){const v=F.V.get(u.id);if(!v)return 'not drawn '+u.id+' '+u.k;if(v.hp!==u.hp||v.y!==u.y||v.c!==u.c)return 'drawn wrong '+u.id} const m=F.meAt(); if(m.x<0||m.x>innerWidth||m.y<0||m.y>innerHeight)return 'off the screen'; const g=document.querySelector('.g-end small'); if(!S.quiet&&C.ahead().me&&!C.ahead().dead&&!C.ahead().won&&!g.textContent.includes(C.ahead().me))return 'End turn says '+g.textContent; return ''}"""
async def main():
    sv=subprocess.Popen(['python3','-m','http.server',str(PORT),'-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); p=await async_playwright().start()
    b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); cx=await b.new_context(viewport={'width':W,'height':H},has_touch=True,device_scale_factor=1)
    await cx.add_init_script("if(!localStorage['gravetide.save.v10'])localStorage['gravetide.save.v10']="+json.dumps(open(save).read())+";localStorage['gravetide.emu']='{}'"); pg=await cx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append((e.stack or str(e))[:400]))
    async def load():
        for _ in range(40):
            try: await pg.goto(f'http://localhost:{PORT}/index.html',wait_until='domcontentloaded'); break
            except Exception: await asyncio.sleep(.2)
        await pg.wait_for_function("document.getElementById('load').hidden",timeout=90000); await pg.wait_for_timeout(900)
    async def rest():
        for _ in range(6): # what is held up has to be taken (11.3)
            g=await pg.query_selector('#prize .go')
            if not g or not await g.is_visible(): break
            await g.click(); await pg.wait_for_timeout(700)
        try: await pg.wait_for_function("!C||$('fight').hidden||C.over||!FIGHT.A.busy&&!F.busy()",timeout=20000)
        except Exception: ok(0,'it never came to rest')
        await pg.wait_for_timeout(120)
    async def enter():
        b=await pg.query_selector('[data-a=fplay]')
        if b and await b.is_visible(): await b.click()
        try: await pg.wait_for_function("C&&!$('fight').hidden",timeout=30000)
        except Exception: pass
        await rest()
    async def shot(k): await pg.wait_for_timeout(700); await pg.screenshot(path=f'{OUT}/{SZ}_{k}.jpg',type='jpeg',quality=88)
    async def js(s): return await pg.evaluate(s)
    async def play(k,most,till="false"):
        for i in range(most):
            await rest()
            if await js(f"!C||!!C.over||!!C.ask||({till})"): break
            r=await js(CHECK); ok(not r,f'{k} {i}: {r}'); await js(f"({BOT})()")
            if i%40==0: await js("F&&(F.speed=3)")
        await rest()
    async def again(k):
        was=await js("JSON.stringify([C.S.me.hp,C.S.me.y,C.S.me.c,C.S.turn,C.S.foes.map(e=>[e.id,e.hp,e.y,e.c]),C.ask])"); await load(); await enter(); ok(await js("!!C")and was==await js("JSON.stringify([C.S.me.hp,C.S.me.y,C.S.me.c,C.S.turn,C.S.foes.map(e=>[e.id,e.hp,e.y,e.c]),C.ask])"),k+': the page was closed, and it is not the same after')
    await load(); await pg.click('[data-a=fplay]'); await pg.wait_for_timeout(1500); await js("STORY.next(h),['way','t8','t12','t16'].forEach(k=>STORY.state(h).told[k]=1),h.ui={},1")
    # the shore
    if PART in ('','shore'):
     await js("$('deep')?.remove(),$('ov').hidden||shut(),HB.open('slip'),1"); await pg.click('[data-a=hbway][data-v="1"]'); await shot('shore_out'); ok(await js("!/undefined|NaN/.test($('main').innerText)"),'words on Set out'); await pg.click('[data-a=ohunt],[data-a=oset]'); await pg.wait_for_function("C&&!$('fight').hidden",timeout=30000); await rest(); await shot('shore_quiet')
     await play('shore',26,"!C.quiet&&C.S.turn>1"); await shot('shore_fight'); await again('shore'); await play('shore',60,"C.quiet&&C.S.fights>2")
     if await js("!!C&&!C.over"):
         await play('shore',60,"C.quiet"); await rest(); await js("FIGHT.press('p:plan'),1"); await shot('shore_plan'); cv=await pg.query_selector('.g-map canvas'); bx=await cv.bounding_box(); await pg.mouse.click(bx['x']+bx['width']*.2,bx['y']+bx['height']*.82); await shot('shore_plan2'); await js("document.querySelector('.g-ask').hidden=true")
         await js("FIGHT.press('p:town:gear'),1"); await shot('shore_town'); ok(await js("!!h.pending&&!$('uback').hidden&&!$('town').hidden"),'in town, and the way back is there'); await pg.click('#uback'); await pg.wait_for_function("C&&!$('fight').hidden",timeout=30000); await rest(); r=await js(CHECK); ok(not r,'back from town '+r); await js("FIGHT.press('p:home'),1"); await pg.wait_for_timeout(1200)
     await pg.wait_for_timeout(2500); await shot('shore_home'); ok(await js("!C&&!h.pending"),'home '+str(await js("[!!C,!!h.pending,C?.over,C?.quiet,FIGHT.A.busy]"))); ok(await js("!/undefined|NaN/.test($('sheet').innerText)"),'words at home'); await js("takeGem(),shut(),1")
     # the sea goes back: shown once, by name, and the ladder and the Next line agree
<<<<<<< HEAD
     await js("h.sea=3,h.rose={was:3,L:[]},(()=>{const w=OPEN.up(h);h.sea=6;h.rose={was:3,L:OPEN.rise(h,w).map(r=>r.p+'.'+r.k)};uRoseShow();return 1})()"); await pg.wait_for_timeout(1800); await shot('sea_rise'); ok(await js("$('ov').hidden||/ open|bell|out of the water/i.test($('sheet').innerText)&&!/undefined|NaN/.test($('sheet').innerText)"),'a page only for a shore, a corner or the bell'); await js("acts.riseno(),1"); ok(await js("!h.rose"),'and shown once')
=======
     await js("h.sea=3,h.rose={was:3,L:[]},(()=>{const w=OPEN.up(h);h.sea=6;h.rose={was:3,L:OPEN.rise(h,w).map(r=>r.p+'.'+r.k)};uOpen1=-1;uRoseShow();return 1})()"); await pg.wait_for_timeout(1800); await shot('sea_rise'); ok(await js("/The Ribs are open/.test($('sheet').innerText)&&!/The Wreck|way down/.test($('sheet').innerText)&&!/undefined|NaN/.test($('sheet').innerText)"),'the shore that opened is told, and nothing smaller'); await js("acts.riseno(),1"); ok(await js("!h.rose"),'and shown once')
>>>>>>> w-road
     await js("acts.ladder(),1"); await shot('sea_ladder'); ok(await js("$('sheet').innerText.includes(GOAL.next(h).rung.n.replace(/^The /,''))"),'the ladder holds the next goal'); await js("shut(),1")
    # the three aims
    for a in (AIM if PART in ('','aims') else ()):
        await js(f"(()=>{{delete h.news;const c=EG.mk('m20',7);c.aim='{a}';h.charts.unshift(c);h.hb={{}};HB.put(c);HB.open('slip');return 1}})()"); await shot(a+'_out'); await js("(()=>{const c=h.charts[0],M=EG.launch(h,{chart:c});mapGo(M);return 1})()"); await pg.wait_for_function("C&&!$('fight').hidden",timeout=40000); await rest(); await play(a,140,"C.S.ps[0]===2&&C.S.turn>1")
        if await js("!!C&&!C.over"): await shot(a+'_fight'); await again(a); await play(a,160)
        await pg.wait_for_timeout(2600); await shot(a+'_end'); ok(await js("!C"),a+' came to an end'); await js("h.pick=null,takeGem(),shut(),1")
    # the way down
    if PART in ('','down'):
     await js("HB.open('slip'),(STORY.state(h).told.way=1),acts.down(),1"); await shot('down_gate')
     ok(await js("!/undefined|NaN|At floor|Next/.test($('deep').innerText)&&document.querySelectorAll('#deep .dpr button').length===Object.keys(DOWN.PRIZES).length"),'the gate asks one thing and names no errand')
     for id in ('keep','named'): await pg.click(f'#deep [data-a=dprize][data-v={id}]'); await pg.wait_for_timeout(200); ok(await js(f"!$('kwt').hidden&&$('kwt').innerText.includes(DOWN.PRIZES['{id}'].d)"),'a prize says what it is at a tap'); await shot('down_tip') if id=='keep' else None
     staked=0
     await js("[...document.querySelectorAll('#deep .dps [data-a=dpow]')].slice(0,2).forEach(b=>b.isConnected&&acts.dpow(b.dataset.v)),1"); await js("acts.dgo(),1"); await pg.wait_for_function("C&&!$('fight').hidden",timeout=40000); await pg.wait_for_timeout(1400); await shot('down_doors'); await again('a door')
     for f in range(14):
         if not await js("!!C&&!C.over"): break
         await pg.wait_for_timeout(1700); k=await js("C.ask?.k"); ok(await js("!!$('deep')&&!/undefined|NaN/.test($('deep').innerText)"),'the question is asked')
         if k=='rope' and not staked:
             staked=1; await shot('down_rope'); o=await js("(()=>{const o=DOWN.offer(C);return {o,b:C.way.bag.length,t:$('deep').innerText}})()"); ok(f"{o['o']['k']} more at floor {o['o']['n']}" in o['t'],'the stake is said'); await pg.click('#deep [data-a=dstay]'); g=await js("(acts.dstay(),[$('deep').className,C.ask.k,C.way.n])"); ok('gone' in g[0] and g[1]=='door','the rope goes up, and the choice holds at once: '+str(g)); await pg.wait_for_timeout(1500); ok(await js("$('deep').classList.contains('doors')&&C.ask.k==='door'"),'then the doors'); await again('after the stake'); await pg.wait_for_timeout(700)
         if k=='rope' and staked and await js("C.ask?.k==='rope'"): await shot('down_rope2'); ok(await js("C.way.bag.length")>=o['b']+o['o']['k'],'the second rope gives what was said'); await js("DOWN.state(h),acts.dup(),1"); break
         await js("(C.S.me.hp=C.S.me.max,1)") # he has to get as far as the second rope
         await pg.click('#deep .ddr'); await pg.wait_for_timeout(700); await rest(); await play('down',2)
         if f==1: await shot('down_room'); await again('a room') if await js("!!C&&!C.ask&&!C.over") else None
         # the first room is fought out. The others are only cleared: what is looked at here lies between the floors, and he has to get as far as the second rope
         if f<1: await play('down',120)
         elif await js("!!C&&!C.ask&&!C.over"): await js("FIGHT.act(R=>{for(const e of R.S.foes)e.hp=0;R.S.foes=[];R.S.waves=[];R.S.quiet=1;DOWN.after(R);return 1},1),1"); await rest()
     await pg.wait_for_timeout(2200); await shot('down_end'); ok(await js("!C&&!!$('deep')&&!/undefined|NaN/.test($('deep').innerText)"),'how it ended'); ok(await js("!/Next:|at floor/.test($('deep').innerText)"),'and no next errand')
     await js("h.down.prz=[{id:'nail',n:6},{id:'keep',n:3,pw:['p_run','p_bell']},{id:'pen',n:6},{id:'chisel',n:9}],h.charts[0]&&(h.charts[0].m=['full']),$('deep')?.remove(),delete h.news,acts.prizes(),1"); await shot('prizes')
     for i,w in enumerate(('nail','keep','pen','chisel')):
         await js("acts.prizes(),1"); await js(f"acts.zpick(h.down.prz.findIndex(z=>z.id==='{w}')),1"); t=await pg.query_selector('#sheet [data-a=ztake]')
         if not ok(t,w+' has something to be used on'): continue
         await t.click(); await pg.wait_for_timeout(300); await js("(()=>{for(const k of ['pw','out','to']){const b=document.querySelector('#sheet [data-a=zopt][data-k='+k+']');b&&b.click()}return 1})()"); await shot('prize_'+w); ok(await js("!/undefined|NaN/.test($('sheet').innerText)&&!document.querySelector('[data-a=zdo]').disabled"),w+' can be used'); m=await js("h.down.prz.length"); await pg.click('[data-a=zdo]'); ok(await js("h.down.prz.length")==m-1,w+' is used')
    ok(not errs,'errors: '+' | '.join(dict.fromkeys(errs))[:900]); print(SZ,n,'checks',f'{len(bad)} failed' if bad else 'all well'); await b.close(); sv.kill(); os._exit(1 if bad else 0)
asyncio.run(main())

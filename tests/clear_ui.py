"""python3 tests/clear_ui.py   The fight as a player handles it (7.0), in a real browser at four sizes: a dragged view stays, a tap works while looking ahead, notes keep off monsters, the ways out answer, and every class can end turns with its crew out."""
import asyncio,json,os,subprocess,sys
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT=os.environ.get('PORT','8855'); bad=[]; n=0
def ok(c,m):
    global n; n+=1
    if not c: bad.append(m); print('FAIL',m)
async def main():
    sv=subprocess.Popen(['python3','-m','http.server',PORT,'-d',R],stdout=-3,stderr=-3)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
            for (W,H),cls,bio in [((690,735),'pyre',1),((390,780),'storm',2),((829,590),'reaver',0),((1280,720),'stalker',3),((690,735),'binder',0)]:
                t=f'{cls} {W}x{H}: '; cx=await b.new_context(viewport={'width':W,'height':H}); await cx.add_init_script("globalThis.FXQ=0;if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+json.dumps(open(f'{R}/studio/s_{cls}.json').read().replace('"cls"','"gen":5,"cls"')))
                pg=await cx.new_page(); er=[]; pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:300])); ev=pg.evaluate; await pg.goto(f'http://localhost:{PORT}/index.html',wait_until='domcontentloaded'); await pg.wait_for_timeout(2500)
                await ev(f"(()=>{{let q=617;setRng(()=>{{q=(q*16807)%2147483647;return q/2147483647}});changed();const n=ATLAS.filter(n=>n.bio=={bio}).sort((a,b)=>Math.abs(a.tier-8)-Math.abs(b.tier-8))[0];fight(mapInfo(h,n.id,0,[]));auto=false;h.gd&&(h.gd.off=1);guideHide()}})()")
                async def still():
                    try: await pg.wait_for_function("!F.busy()&&!C.ev.length&&!ending",timeout=40000)
                    except Exception: ok(0,t+'the fight stood still')
                    await pg.wait_for_timeout(600)
                await still(); x=W/2+60; box=await ev("(()=>{const r=$('cv').getBoundingClientRect(),h=$('hand').getBoundingClientRect();return [r.top,h.top]})()"); y0=box[0]+90
                async def drag(d): await pg.mouse.move(x,y0 if d>0 else y0-d); await pg.mouse.down(); await pg.mouse.move(x,(y0 if d>0 else y0-d)+d/2,steps=4); await pg.mouse.move(x,(y0 if d>0 else y0-d)+d,steps=4); await pg.mouse.up(); await pg.wait_for_timeout(900)
                await drag(170); a=await ev('F.pk0'); ok(a>2,t+f'a drag should look ahead, got {a}'); await pg.wait_for_timeout(1200); ok(abs(await ev('F.pk0')-a)<.01,t+'the view should stay where it was put'); await drag(-60); c=await ev('F.pk0'); ok(0<c<a,t+f'a drag back should come back a little, {a} to {c}')
                await ev("uPeek(5)"); await pg.wait_for_timeout(700); far=await ev("(()=>{const r=$('cv').getBoundingClientRect(),h=$('hand').getBoundingClientRect().top;for(const [m,v] of F.gh){const p=F.foot(v);if(p.y>90&&r.top+p.y<h-90)return [r.left+p.x,r.top+p.y-p.S*.3]}return null})()")
                if far: await pg.mouse.click(*far); await pg.wait_for_timeout(300); ok(await ev("!$('tip').hidden&&/rows ahead/.test($('tip').textContent)"),t+'a tap on somebody far off should say who he is')
                await ev('uDrop()'); await pg.click("#cmd button:has-text('Back to you')",timeout=8000); await pg.wait_for_timeout(700); ok(await ev('F.pk0')<=2.01 and not await ev('pkU'),t+'Back to you should come back')
                s=await pg.query_selector('#strip'); r=await s.bounding_box(); await pg.mouse.click(r['x']+r['width']/2,r['y']+r['height']*.3); await pg.wait_for_timeout(500); ok(await ev('F.pk0')>3,t+'a tap on the strip should look there'); await ev('uWalkOn()'); await still(); ok(not await ev('pkU'),t+'walking should bring the view back')
                # wake a pack, send everyone out, and play some turns
                for turn in range(5):
                    if await ev("!C||!!C.over||!!C.offer"): break
                    await ev("(()=>{if(uQuiet()){const s=[...C.steps().values()].filter(s=>uWakes(s.y,s.c).length)[0];s?C.step(s.y,s.c):WORLD.walkOn(C);F.pull();hand();uDrop()}C.life=C.D.life})()"); await still()
                    await ev("(()=>{C.mana=9;for(let i=C.hand.length-1;i>=0;i--){const I=C.K[C.hand[i]?.s];if(I?.kind!=='crew')continue;const p=CREWB.bestPlace(C,I);if(p)C.play(i,...p)}F.pull();hand();uDrop()})()"); await still(); await pg.wait_for_timeout(500)
                    v=await ev("""(()=>{const o=[];for(const e of [...C.ents.values()]){uDrop();lookM=e.id;uLook(e);uCmd();uTipAt();const T=$('tip');if(T.hidden)continue;const f=$('fld').getBoundingClientRect(),r=T.getBoundingClientRect(),q=e.boss?null:uTopOf(F.V.get(e.id)||F.hero);if(r.left<f.left||r.right>f.right+1||r.top<f.top-1||r.bottom>innerHeight)o.push('off the field');if(q){const x=Math.min(r.right-f.left,q.x+q.S*.28)-Math.max(r.left-f.left,q.x-q.S*.28),y=Math.min(r.bottom-f.top,q.b)-Math.max(r.top-f.top,q.y);if(x>0&&y>0&&x*y>.4*q.S*.56*(q.b-q.y))o.push(e.ty+' is under his own note')}}uDrop();return o})()"""); ok(not v,t+f'notes: {v}')
                    await pg.wait_for_timeout(500); k=await ev('uWyL.length'); 
                    if k:
                        for i in range(k): 
                            if await ev(f"!uWyL[{i}]||C.over||!uIdle()"): break
                            act=await ev(f"['hit','shove','step'].includes(uWyL[{i}].t)"); ok(await ev(f"(()=>{{const k=()=>[C.me.y,C.me.c,C.free,C.mana,C.swung,C.shoves,[...C.ents.values()].map(e=>e.hp+'.'+e.y+'.'+e.c)].join('|'),a=k();uWay({i});const w=!!(armed||lookM!=null||pickU||sel>=0)||k()!==a;select(-1);uDrop();return w}})()"),t+f'way out {i} does nothing')
                            if act: await still(); break  # it was done, so the others are different now
                    e=await ev("(()=>{const L=[...document.querySelectorAll('#cmd button')].filter(b=>b.offsetWidth).map(b=>b.getBoundingClientRect());return L.some(r=>r.left<0||r.right>innerWidth||r.height<43)})()"); ok(not e,t+'a button is off the screen or too small')
                    await ev('endTurn()'); await still()
                ok(not er,t+f'errors {er[:2]}'); await cx.close(); print('done',t,flush=True)
            await b.close()
    finally: sv.kill()
    print(f'clear_ui: {n} checks, {len(bad)} failed')
    if bad: sys.exit(1)
asyncio.run(main())

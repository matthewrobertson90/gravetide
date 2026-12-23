"""a first defeat in map three: what the voice says. Also measures the Next line at 360 wide for its longest wordings"""
import asyncio,subprocess
from playwright.async_api import async_playwright
async def main():
    sv=subprocess.Popen(['python3','-m','http.server','8471','-d','/home/claude/gravetide'],stdout=-3,stderr=-3)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox']); cx=await b.new_context(viewport={'width':360,'height':640},has_touch=True); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',str(e)[:400])); ev=pg.evaluate; await asyncio.sleep(1)
            await pg.goto('http://localhost:8471/index.html',wait_until='domcontentloaded'); await pg.wait_for_function("$('load').hidden",timeout=90000)
            await ev("(()=>{const x=newHero('storm');x.gd={v:1,s:2,d:{strike:1,aim:1,breath:1,brace:1,sig:1,boss:1,wind:1,boon:1,fit:1,tree:1,case:1,kindle:1,paid:1},r:{},kd:1};x.st.maps=2;x.tree=[x.tree[0]];DB.heroes.push(x);DB.cur=DB.heroes.length-1;h=x;P0=null;$('start').hidden=true;const M=EG.launch(x,{chart:x.charts[0],lures:[]});changed();mapGo(M)})()")
            await pg.wait_for_function("!!C&&$('load').hidden&&!$('fight').hidden",timeout=60000); await pg.wait_for_timeout(3500)
            for tp,nm in ((0,'a'),(1,'b')):
                await ev("C.mana=0;C.portals=1;C.life=1;C.ward=0;C.barrier=0;for(const e of C.ents.values()){C.put(e,0);const c=[0,1,2,3,4,5].find(c=>!C.grid[4][c]);if(c!=null){e.y=4;e.c=c}C.put(e,1);e.dmg=400;e.rng=0;e.sure=0}"+("" if tp==0 else ";h.bag.forEach(i=>0)")); await ev("C.S.block=0;C.endTurn();F.pull()"); await pg.wait_for_function("$('sheet').classList.contains('uhaul')",timeout=60000); await pg.wait_for_timeout(4500); print(await ev("[GUIDE.cur(),C]")); await pg.screenshot(path=f'/home/claude/studio/front/guide_shots/lost_{nm}.jpg',type='jpeg')
                if tp==0: await ev("h.tree=[h.tree[0],...TREE[h.tree[0]].adj.slice(0,1)];h.bonusPts=-h.lvl;acts.gdon()"); await pg.wait_for_timeout(1500); print('after',await ev("[GUIDE.cur(),h.charts.length,h.gd.m]")); await ev("(()=>{const M=EG.launch(h,{chart:h.charts[0],lures:[]});mapGo(M)})()"); await pg.wait_for_function("!!C&&!$('fight').hidden",timeout=60000); await pg.wait_for_timeout(3500)
            await ev("acts.gdon()"); await pg.wait_for_timeout(900)
            await ev("h.gd.s=9;h.gd.r={}")
            r=await ev("""(async()=>{const O=[];const bar=$('gnext');const wt=()=>new Promise(r=>setTimeout(r,260));h.bag=[];h.gear.weapon.gd=0;for(const l of LETTERS){for(const k in h.letters)delete h.letters[k];h.letters[l.id]=l.need;await wt();const b=bar.querySelector('b');O.push([b.textContent,b.scrollWidth>b.clientWidth+1||bar.scrollHeight>bar.clientHeight+3,bar.offsetHeight]);h.letters[l.id]=l.need-1;await wt();const d=bar.querySelector('b');O.push([d.textContent,d.scrollWidth>d.clientWidth+1||bar.scrollHeight>bar.clientHeight+3,bar.offsetHeight])}O.sort((a,b)=>b[0].length-a[0].length);return {n:O.length,cut:O.filter(o=>o[1]).length,tallest:Math.max(...O.map(o=>o[2])),longest:O.slice(0,3)}})()"""); print(r)
            await ev("(()=>{for(const k in h.letters)delete h.letters[k];h.letters.l16=5;})()"); await pg.wait_for_timeout(400); await ev("town('atlas')"); await pg.wait_for_timeout(900); await pg.screenshot(path='/home/claude/studio/front/guide_shots/next_360.jpg',type='jpeg'); await b.close()
    finally: sv.kill()
asyncio.run(main())

"""Behaviour and layout checks for the interface at three sizes. No pictures unless something fails."""
import asyncio,json,subprocess,sys
MOCK='--mock' in sys.argv
from playwright.async_api import async_playwright
SAVE=open('/home/claude/studio/s_reaver.json').read()
EDGE="""(()=>{const W=innerWidth,bad=[];for(const s of U_CS.values()){Object.assign(s,{x:s.tx,y:s.ty,r:s.tr,s:s.ts,f:0,a:0,b:0,vx:0,vy:0,wait:0});uPut(s)}for(const el of $('hand').children){const q=[el,...el.querySelectorAll('.nm,.tx,.co,.ct,.hid')];for(const e of q){const r=e.getBoundingClientRect();if(r.width&&(r.left<-.5||r.right>W+.5))bad.push([e.className,Math.round(r.left),Math.round(r.right)].join(' '))}for(const e of el.querySelectorAll('.nm,.tx'))if(e.scrollWidth*(parseFloat(el.style.getPropertyValue('--sx'))||1)>e.clientWidth+1&&!e.matches('.tx')&&!el.classList.contains('under'))bad.push('clip '+e.textContent)}return bad.slice(0,4)})()"""
SMALL="""(()=>{const o=[];for(const e of document.querySelectorAll('#town *,#sheet *,#fight *')){if(!e.offsetParent||e.closest('[aria-hidden=true]'))continue;const t=[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim());if(t&&parseFloat(getComputedStyle(e).fontSize)<12.9)o.push(e.className+':'+e.textContent.slice(0,20))}return [...new Set(o)].slice(0,8)})()"""
TAP="""(()=>{const o=[];for(const e of document.querySelectorAll('#main button,#top button,#nav button,#fight button:not(.card),#sheet button')){const r=e.getBoundingClientRect();if(r.width&&(r.height<39.5||r.width<37)&&!e.classList.contains('kw'))o.push((e.className||e.id)+' '+Math.round(r.width)+'x'+Math.round(r.height))}return [...new Set(o)].slice(0,8)})()"""
OUT="""(()=>{const o=[];for(const e of document.querySelectorAll('#main *,#sheet *,#top *')){if(e.closest('svg,.nodrag,.bag,#tlab,.rays,.pick,[data-keep],.hb,.flags'))continue;const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.left<-1)&&getComputedStyle(e).position!='absolute')o.push((e.className||e.tagName)+' '+Math.round(r.left)+'..'+Math.round(r.right))}return [...new Set(o)].slice(0,6)})()"""
async def main():
    sv=subprocess.Popen(['python3','-m','http.server','8798','-d','/home/claude/gravetide'],stdout=-3,stderr=-3)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox'])
            for W,H in tuple(tuple(map(int,a.split("x"))) for a in sys.argv[1:] if a[0]!="-") or ((390,780),(360,640),(320,568),(1200,800),(800,370)):
                cx=await b.new_context(viewport={'width':W,'height':H},has_touch=W<700); await cx.add_init_script("if(!localStorage['gravetide.save.v1'])localStorage['gravetide.save.v1']="+json.dumps(SAVE)); pg=await cx.new_page(); await pg.route('**/ui.js',lambda r:asyncio.ensure_future(r.fulfill(body=open('/home/claude/gravetide/ui.js').read(),content_type='text/javascript'))); pg.on('pageerror',lambda e:print('ERR',W,(e.stack or str(e))[:400]))
                await pg.goto('http://localhost:8798/index.html',wait_until='domcontentloaded'); await pg.wait_for_function("$('load').hidden",timeout=60000)
                ev=pg.evaluate
                async def chk(n):
                    await pg.wait_for_timeout(450); r=[await ev(SMALL),await ev(TAP),await ev(OUT)]; 
                    if any(r): print(W,n,'small',r[0],'tap',r[1],'out',r[2])
                for t in ('gear','skills','tree','hero'): await ev(f"acts.tab('{t}')"); await chk(t)
                await ev("acts.hetab('nums')"); await chk('nums'); await ev("acts.hetab('opts')"); await chk('opts')
                await ev("town('gear');acts.item(h.bag.find(i=>i.r==2).id);acts.bench();acts.cpick('flux')"); await chk('item'); print(W,'compare strip above foot',await ev("(()=>{const a=$('sheet').querySelector('.vs').getBoundingClientRect(),f=$('sheet').querySelector('.foot').getBoundingClientRect();return [Math.round(a.bottom),Math.round(f.top)]})()"))
                n0=await ev("h.cur.flux"); await pg.click('.ctell button'); print(W,'craft spent',n0-await ev("h.cur.flux"),'fresh lines',await ev("document.querySelectorAll('.md.fresh').length")); await ev("shut()")
                # drag a bag item to its slot
                await ev("town('gear')"); await pg.wait_for_timeout(300); d=await ev("(()=>{const it=h.bag.find(i=>{if(!cmp(i)||KIND[cmp(i).s])return 0;const r=document.querySelector(`.bag [data-v=\"${i.id}\"]`).getBoundingClientRect(),g=$('bagt').getBoundingClientRect();return r.top>=g.top&&r.bottom<=g.bottom}),b=document.querySelector(`.bag [data-v=\"${it.id}\"]`).getBoundingClientRect(),s=cmp(it).s,t=document.querySelector(`[data-a=worn][data-v=${s}]`).getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,t.x+t.width/2,t.y+t.height/2,it.id,s]})()")
                await pg.mouse.move(d[0],d[1]); await pg.mouse.down(); await pg.mouse.move(d[0]+20,d[1],steps=3); await pg.mouse.move(d[2],d[3],steps=6); tg=await ev("document.querySelector('.k-delta')?.innerText"); await pg.screenshot(path=f'n/{W}_drag.png'); await pg.mouse.up(); await pg.wait_for_timeout(200); print(W,'drag equip',await ev(f"h.gear['{d[5]}']?.id=={d[4]}"),repr(tg),'sheet stayed shut',await ev("$('ov').hidden"))
                # hold to inspect
                q=await ev("(()=>{const b=document.querySelector('.bag .it[data-v]').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()"); await pg.mouse.move(*q); await pg.mouse.down(); await pg.wait_for_timeout(700); print(W,'inspect',await ev("!!$('insp')")); await pg.mouse.up(); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(100); print(W,'inspect closed',await ev("!$('insp')&&$('ov').hidden"))
                # drag a gem into a socket
                await ev("skT='gems';skF='main';town('skills')"); await pg.wait_for_timeout(300); g=await ev("(()=>{const e=document.querySelector('.pg[data-g]:not(.no)'),b=e.getBoundingClientRect(),t=document.querySelector('.sk1').getBoundingClientRect();return [b.x+b.width/2,b.y+24,t.x+t.width/2,t.y+24,e.dataset.g]})()"); await pg.mouse.move(g[0],g[1]); await pg.mouse.down(); await pg.mouse.move(g[0],g[1]-20,steps=3); await pg.mouse.move(g[2],g[3],steps=5); await pg.mouse.up(); await pg.wait_for_timeout(200); print(W,'gem set',await ev(f"h.skills.main.s[0]=='{g[4]}'"))
                await ev("DB.seen=1;DB.sigs={reaver:1};fight(mapInfo(h,'m4',0,[]))"); await pg.wait_for_function("!F.busy()&&!handRaf",timeout=60000); await chk('fight')
                if await ev("typeof INKS!=='undefined'"):
                    await ev("shut();C=null;h.inks={tideline2:2,gilt4:1};skF='main';skG=null;skC=1;skT='inks';town('skills')"); await chk('inks'); k=await ev("(()=>{const a=document.querySelector('.pg[data-k]'),b=a.getBoundingClientRect(),t=document.querySelector('.cpy[data-i=\"0\"]').getBoundingClientRect();return [b.x+b.width/2,b.y+24,t.x+14,t.y+t.height/2,a.dataset.k]})()"); await pg.mouse.move(k[0],k[1]); await pg.mouse.down(); await pg.mouse.move(k[0],k[1]-20,steps=3); await pg.mouse.move(k[2],k[3],steps=5); await pg.mouse.up(); await pg.wait_for_timeout(250); print(W,'ink dragged on',await ev(f"h.skills.main.ink[0]=='{k[4]}'")); await ev("fight(mapInfo(h,'m4',0,[]))"); await pg.wait_for_function("!F.busy()&&!handRaf",timeout=60000)
                bad=[]
                for hnd in ('main','main main second rite rite','main second grant rite','main main main second second grant rite rite','main main main main second second second grant grant rite rite','main second grant rite main:st','main main:tideline2 main:gilt4 main:lamprey3 second second:lead1 rite'):
                    await ev("(q)=>{C.K.grant=C.K.grant||{...C.K.main,id:'starfall',sk:SKILLS.starfall,slot:'grant',cost:2};U_CS.clear();$('hand').innerHTML='';C.hand=q.split(' ').map((s,i)=>({s:s.split(':')[0],u:'z'+q.length+i,...(s.includes(':st')?{st:1}:s.includes(':')?{ink:s.split(':')[1]}:{})}));sel=-1;hand()}",hnd)
                    for k in [-1]+list(range(len(hnd.split()))): await ev(f"sel={k};hand()"); r=await ev(EDGE); bad+=[(hnd,k,r)] if r else []
                print(W,'hand edges',bad[:4] or 'ok','cw',await ev("uCw.toFixed(0)"),'console',await ev("[$('hud').getBoundingClientRect().bottom<=innerHeight+1,document.documentElement.scrollWidth<=innerWidth]")); await cx.close()
            await b.close()
    finally: sv.kill()
asyncio.run(main())

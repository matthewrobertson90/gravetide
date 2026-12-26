"""python3 studio/trim/play.py DIR OUT WxH class tier map rules(0|1) [shot every N turns=0] [speed=3]   Plays one whole map of the built page by touch and says what happened.
The game's own autopilot chooses on a copy of the fight, and every choice is made with a finger: cards, squares, buttons. PORT=7602. Checks what End turn promised against what was lost, errors, and files that were asked for. Plain drawing by default, ten times as quick here; GL=1 uses the real effects."""
import asyncio,json,os,sys,subprocess
from playwright.async_api import async_playwright
D,OUT,sz,cls,tier,mp,on,*r=sys.argv[1:];W,H=map(int,sz.split('x'));EV=int(r[0]) if r else 0;SPD=int(r[1]) if len(r)>1 else 3;PORT=os.environ.get('PORT','7602')
ASK="""()=>{ // what to do next, as one thing to touch
 const fv=document.querySelector('#fellv button,#trimn button'); if(fv){const r=fv.getBoundingClientRect();return{k:'tap',x:r.x+r.width/2,y:r.y+r.height/2,n:'go on'}}
 if(!C)return $('ov').hidden?{k:'wait'}:{k:'over'}; if(C.over)return{k:'wait'}; if(!$('ov').hidden){return{k:'sheet'}}
 const mid=e=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}},sq=(y,c)=>{const p=F.at(y,c),r=$('cv').getBoundingClientRect();return{x:r.x+p.x,y:r.y+p.y-2}};
 if(C.offer){const b=document.querySelector('#boons .bcard');return b?{k:'tap',...mid(b),n:'blessing'}:{k:'wait'}} if(C.offerFog)return{k:'js'};
 if(WORLD.quiet(C)){const b=document.querySelector('#cmd [data-c^=walk]')||document.querySelector('#cmd [data-c^=go]');if(b&&(window.WN=(window.WN||0)+1)<60)return{k:'tap',...mid(b),n:'walk'};window.WN=0;return{k:'js'}} window.WN=0;
 const s=FORE.dup(C);s.fore=1;s.win=function(){this.over='won'};s.die=function(){this.over='lost'};s.drop=s.give=s.fall=()=>{};s.ev=[];const R0=Math.random;s.autoStep();setRng(Math.random);
 const e=s.ev.find(e=>/^(step|play|swing|shove|end|heal|light)$/.test(e.t)); if(e?.t==='light')return{k:'js'}; if(!e)return{k:'js'}; if(e.t==='end')return{k:'end',...mid($('endt'))};
 if(e.t==='step')return{k:'sq',...sq(e.y,e.c),n:'step'}; if(e.t==='swing'||e.t==='shove'){const m=C.ents.get(e.id);return{k:'mon',...sq(m.y,m.c),n:e.t}} if(e.t==='heal')return{k:'tap',...mid($(e.tonic?'f1':'f0')),n:'flask'};
 let i=C.hand.findIndex(q=>q.s===e.s&&C.canPay(q));if(i<0)i=C.hand.findIndex(q=>q.s===e.s);i=uFront[i]??i;const el=U_CS.get(String(C.hand[i].u)).el,b=el.getBoundingClientRect(),q=s.ev.find(x=>x.t==='cast'&&x.y!=null&&x.cells?.length)||s.ev.find(x=>x.t==='mup'),I=C.K[e.s];return{k:'card',x:b.x+b.width*.28,y:b.y+b.height*.55,to:q&&!uNoSq(I)?sq(q.y,q.c):null,at:q?[q.y,q.c]:null,n:I.sk.n}}"""
async def main():
    sv=subprocess.Popen(['python3','-m','http.server',PORT,'-d',D],stdout=-3,stderr=-3);errs=[];req=set();bad=set();log=[];fc=[]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox',*(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] if os.environ.get('GL') else ['--disable-webgl','--disable-3d-apis'])]);touch=W<1000;cx=await b.new_context(viewport={'width':W,'height':H},has_touch=touch)
            await cx.add_init_script("globalThis.FXQ="+os.environ.get('FXQ','1')+";localStorage['gravetide.save.v5']='REAL';localStorage['gravetide.trim.last']="+json.dumps(json.dumps(dict(cls=cls,t=int(tier),map=int(mp),on=on=='1')))+";localStorage['gravetide.trim.set']='{\"spd\":%d}'"%SPD)
            pg=await cx.new_page();pg.on('pageerror',lambda e:errs.append((e.stack or str(e))[:400]));pg.on('console',lambda m:errs.append('console '+m.text[:200]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'swiftshader' not in m.text.lower() else None);pg.on('request',lambda q:req.add(q.url));pg.on('response',lambda q:bad.add(q.url) if q.status>=400 else None)
            await pg.goto(f'http://localhost:{PORT}/index.html',wait_until='load');await pg.wait_for_timeout(1500);await pg.screenshot(path=OUT+'_0.png')
            tap=(lambda x,y:pg.touchscreen.tap(x,y)) if touch else (lambda x,y:pg.mouse.click(x,y));g=await pg.locator('#start .go').bounding_box();await tap(g['x']+g['width']/2,g['y']+g['height']/2);await pg.wait_for_function("C&&F",timeout=30000);await pg.wait_for_timeout(1800);await pg.screenshot(path=OUT+'_1.png');n=2;last=0;same=0;pk=None
            for _ in range(900):
                try:await pg.wait_for_function("!C||C.over||document.querySelector('#fellv')||(!F.busy()&&!C.ev.length&&!handRaf)",timeout=20000)
                except Exception:log.append('busy')
                a=await pg.evaluate("s=>{if(F)F.speed=s}",int(os.environ.get('FS','8'))) or await pg.evaluate(ASK);k=a['k']
                if k=='over':break
                if k=='wait':await pg.wait_for_timeout(350);continue
                if k=='sheet':await pg.evaluate("shut()");log.append('stray sheet');continue
                if k=='js':await pg.evaluate("()=>{C.autoStep();F.pull();hand();uLit();uCmd()}");log.append('js');continue
                t=await pg.evaluate("C.turn")
                if EV and t!=last and t%EV==0 and not await pg.evaluate("WORLD.quiet(C)"):await pg.wait_for_timeout(500);await pg.screenshot(path=f'{OUT}_{n}.png');n+=1
                last=t;st=await pg.evaluate("[C.turn,C.mana,C.hand.length,C.me.y,C.me.c,C.swung,C.W.oy].join()");same=same+1 if st==pk else 0;pk=st
                if same>4:await pg.evaluate("()=>{C.autoStep();F.pull();hand();uDrop()}");log.append('stuck on '+json.dumps(a)[:120]);same=0;continue
                if k=='end':
                    pr=await pg.evaluate("[uThr?uThr.dmg:0,$('endt').innerText,C.trimT.lost,C.portals,C.life+C.ward,uThr?uThr.miss:0]");await tap(a['x'],a['y']);await pg.wait_for_timeout(200)
                    try:await pg.wait_for_function("!C||C.over||document.querySelector('#fellv')||(!F.busy()&&!ending)",timeout=30000)
                    except Exception:pass
                    q=await pg.evaluate("C?[C.trimT.lost,C.portals]:null")
                    if q and q[1]==pr[3]:fc.append((round(pr[0]),round(q[0]-pr[2])))
                elif k=='card':
                    await tap(a['x'],a['y']);await pg.wait_for_timeout(160)
                    if a['to']:
                        await tap(a['to']['x'],a['to']['y']);await pg.wait_for_timeout(120)
                        if await pg.evaluate("sel>=0"):await tap(a['to']['x'],a['to']['y'])
                    elif await pg.evaluate("sel>=0"):
                        z=await pg.evaluate("(()=>{const e=[...document.querySelectorAll('#hand .sel')][0]?.getBoundingClientRect();return e?[e.x+e.width*.4,e.y+e.height*.5]:null})()")
                        if z:await tap(*z)
                    await pg.wait_for_timeout(150)
                    if await pg.evaluate("sel>=0&&!F.busy()"):await pg.evaluate("select(-1)")
                elif k=='mon':
                    await tap(a['x'],a['y']);await pg.wait_for_timeout(200);z=await pg.evaluate("n=>{const b=document.querySelector(`#cmd [data-c^=${n==='swing'?'hit':'shove'}]`)?.getBoundingClientRect();return b?[b.x+b.width/2,b.y+b.height/2]:null}",a['n'])
                    if z:await tap(*z)
                else:await tap(a['x'],a['y'])
                await pg.wait_for_timeout(120)
            await pg.wait_for_timeout(1200);await pg.screenshot(path=OUT+'_end.png');res=await pg.evaluate("TPAGE.last");tx=await pg.evaluate("$('sheet').innerText.replace(/\\n+/g,' / ').slice(0,600)");keys=await pg.evaluate("(()=>{const f=document.createElement('iframe');document.body.append(f);const L=f.contentWindow.localStorage,o={};for(let i=0;i<L.length;i++)o[L.key(i)]=L.getItem(L.key(i)).slice(0,20);return JSON.stringify(o)})()")
            await b.close()
    finally:sv.kill()
    ex=[f for f in fc if f[1]==f[0] or abs(f[1]-f[0])<=2];ov=[f for f in fc if f[1]>f[0]+2]
    print(cls,tier,mp,'trim' if on=='1' else 'today',json.dumps(res));print(' ',tx);print('  forecast: turns',len(fc),'exact',len(ex),'more than promised',ov,'less',len(fc)-len(ex)-len(ov));print('  log',{x:log.count(x) for x in log});print('  errors',list(dict.fromkeys(errs))[:6],'404',list(bad)[:6],'outside',[u for u in req if 'localhost' not in u and not u.startswith(('blob','data'))][:4]);print('  store',keys)
    fn=os.environ.get('REQ')
    if fn:open(fn,'a').write('\n'.join(sorted(u.split(PORT+'/')[1].split('?')[0] for u in req if PORT+'/' in u))+'\n')
asyncio.run(main())

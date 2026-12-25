"""play.py class [size[,flags]] [mode] [seconds] [maps] : a first sitting from Begin, doing what the ring says at a reader's pace.
mode: follow | wrong (taps other things first, at every lesson) | reload (loads the page again at every lesson) | skip
flags: turbo (with fast: the fight at sixteen times the speed, for repeats on a slow machine), flat (no WebGL: the plain field, much lighter), nopic (no pictures, quicker), mouse, r (reduced motion), fast (no reading time, and maps from the fourth on play themselves, all at three times the speed), full (full graphics)
seconds: stop after so long. maps: stop after so many won. PORT, SHOTS and OUT can be set in the environment. A ring that does nothing when tapped is printed as DEAD RING"""
import asyncio,sys,json,time,random,subprocess,atexit,signal,os
from playwright.async_api import async_playwright
cls=sys.argv[1]; wh=(sys.argv[2] if len(sys.argv)>2 else '390x780').split(','); mode=sys.argv[3] if len(sys.argv)>3 else 'follow'; stop=float(sys.argv[4]) if len(sys.argv)>4 else 1500; most=int(sys.argv[5]) if len(sys.argv)>5 else 99
W,H=map(int,wh[0].split('x')); S=os.environ.get('SHOTS','/tmp/e_guide/shots/'); os.makedirs(S,exist_ok=True); tag=f'{mode}_{cls}_{wh[0]}'; port=int(os.environ.get('PORT',0)) or 8851+random.randrange(9); fast='fast' in wh
HOLD=('feel','braced','rope','boss','worn2','noise','water','stag','air','auto','paid','firm')
INFO="""(()=>{const g=h&&h.gd,r=document.querySelector('.gd-gr').getBoundingClientRect(),on=!$('gd').hidden,ok=document.querySelector('[data-a=gdok]'),R=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};return {k:on?GUIDE.cur():null,r:on&&!document.querySelector('.gd-gr').hidden?[r.left+r.width/2,r.top+r.height/2,r.width,r.height]:null,ok:on&&ok.offsetWidth&&ok.textContent==='Got it'?R(ok):null,ft:F?F.t:0,fight:!!C&&!$('fight').hidden,busy:!$('load').hidden||!!document.querySelector('.lau,#gopen')||(!!C&&!$('fight').hidden&&(F.busy()||C.ev.length>0||!!C.over)),s:g&&g.s,lvl:h&&h.lvl,maps:h&&h.st.maps,kills:h&&h.st.kills,turn:C?C.turn:0,boss:!!(C&&C.boss&&!C.boss.slp),worn:h?Object.values(h.gear).some(i=>i&&i.gd):0,sheet:$('ov').hidden?'':$('sheet').className||'sheet',tab,uni:!!document.querySelector('#uni,#keptm'),boons:!$('boons').hidden,
 sig:JSON.stringify([C?[C.turn,C.played,C.me,C.W&&C.W.oy,sel,aimC,armed,!!aimS,aimS&&aimS.at,pickU,lookM,C.mana,C.ents.size,C.stash.length,C.portals]:0,tab,$('ov').hidden,$('sheet').innerHTML.length,GUIDE.cur(),h?[h.charts.length,h.tree.length,h.bag.length,h.st.maps,JSON.stringify(h.skills).length]:0,document.querySelector('#hdr')?.innerHTML.length])}})()"""
# an ordinary turn, as somebody plays it who has understood the lessons: walk up and stop short of them, best card first, off the red, then end the turn
TURN="""(()=>{if(C.over||C.offer||C.offerFog)return null;const at=(y,c)=>GUIDE.spot(y,c),end=()=>{const r=$('endt').getBoundingClientRect();return ['end',r.left+r.width/2,r.top+r.height/2]};
 const cd=i=>{const r=U_CS.get(String(C.hand[i].u)).el.getBoundingClientRect();return ['card',r.left+Math.min(16,r.width/3),r.top+r.height*.5,i]};
 if(sel>=0)return ['off'];if(uQuiet()){const w=GUIDE.way();if(w)return ['step',...at(w.y,w.c)]}
 const L=C.hand.map((c,i)=>i).filter(i=>uFront[i]===i&&C.canPay(C.hand[i])&&C.K[C.hand[i].s].kind!=='rite'&&!uFar(C.hand[i])&&!(uQuiet()&&![...C.ents.values()].length));
 if(L.length){const i=L.sort((a,b)=>{const v=i=>{const I=C.K[C.hand[i].s];if(I.kind==='crew')return 1e6;if(I.minion)return C.minions.length<C.D.cap?1e5:0;const q=C.best(I);return (q?q.v:0)/Math.max(.5,C.costOf(C.hand[i]))};return v(b)-v(a)})[0];return cd(i)}
 if(!uQuiet()&&C.canStep()&&C.free>0){const o=GUIDE.off();if(o)return ['step',...at(o.y,o.c)];const n=[...C.steps().values()].filter(s=>uFrom&&C.hand.some(k=>C.canPay(k)&&C.K[k.s].kind==='skill'&&!C.K[k.s].minion&&uFrom(C.K[k.s],s.y,s.c))&&IT.danger(C,s.y,s.c)<C.D.life*.05)[0];if(n&&C.hand.some(k=>C.canPay(k)))return ['step',...at(n.y,n.c)]}
 return end()})()"""
CLK="""(()=>{globalThis.__g=0;globalThis.__w=0;let l=performance.now();const f=t=>{const d=(t-l)/1000;l=t;if(typeof C!=='undefined'&&C&&!$('fight').hidden){__w+=d;__g+=Math.min(d,typeof F!=='undefined'&&F.dtm||.05)}requestAnimationFrame(f)};requestAnimationFrame(f)})()"""
LITE="(()=>{const d=Field.prototype.draw;window.__shot=0;Field.prototype.draw=function(a,b){if(window.__shot||!this.__n||this.__n++%40===0){this.__n=this.__n||1;return d.call(this,a,b)}}})()"
async def main():
    sv=subprocess.Popen(['python3','-m','http.server',str(port),'-d','/home/claude/gravetide'],stdout=-3,stderr=-3); atexit.register(sv.kill); signal.signal(signal.SIGTERM,lambda *a:sys.exit(1)); errs=[]; log=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']+(['--disable-gpu','--disable-3d-apis'] if 'flat' in wh else ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])); cx=await b.new_context(viewport={'width':W,'height':H},has_touch='mouse' not in wh,reduced_motion='reduce' if 'r' in wh else 'no-preference'); await cx.add_init_script("localStorage['gravetide.emu']='{}'"); pg=await cx.new_page(); pg.on('pageerror',lambda e:(errs.append(str(e)),print('ERR',(e.stack or str(e))[:500],flush=True))); ev=pg.evaluate
        for _ in range(40):
            try: await pg.goto(f'http://localhost:{port}/index.html',wait_until='domcontentloaded'); break
            except Exception: await asyncio.sleep(.2)
        up=lambda:pg.wait_for_function("$('load').hidden",timeout=90000); await up()
        async def lite():
            if 'full' not in wh: await ev("DB.gfx='low';Field.lock=globalThis.FXQ??1;"+("DB.spd=16;" if 'turbo' in wh else "DB.spd=3;" if fast else "")+"save()"); await ev(LITE)
            await ev(CLK)
        await lite(); shot=0
        async def snap(l):
            if 'nopic' in wh: return
            nonlocal shot; shot+=1; await ev('window.__shot=1'); await pg.wait_for_timeout(260); 
            try: await pg.screenshot(path=f'{S}{tag}_{shot:02d}_{l}.jpg',type='jpeg',quality=72)
            except Exception: print('      no picture',flush=True)
            await ev('window.__shot=0')
        tap=(lambda x,y:pg.mouse.click(x,y)) if 'mouse' in wh else (lambda x,y:pg.touchscreen.tap(x,y))
        # the clock a player would see: on a slow machine the game runs slower than the wall, so a fight is counted in game time, and reading and thinking are added
        t0=time.time(); A={'x':None,'ft':0,'adj':0.0,'w':time.time(),'th':0.0}; T=lambda:time.time()-t0; mark=lambda k:(log.append(k),print(f"{T():6.1f}s ~{A['adj']:5.0f}s {k}",flush=True))
        await pg.click('[data-a=begin]'); await pg.wait_for_timeout(300 if fast else 4000); await ev(f"document.querySelector('.go[data-v={cls}]').click()"); await pg.wait_for_timeout(300 if fast else 2000); await pg.click('#sheet .go'); mark('go out')
        if mode=='skip': await pg.wait_for_timeout(500); await pg.click('[data-a=gdvet]')
        elif fast: await pg.wait_for_timeout(400); await pg.click('[data-a=gdnext]')
        seen=set(); did=set(); calm0=quiet=time.time(); idle=0; nlog=0; dead=0; last=None; same=0; won=0; wt={}
        def once(k):
            if k not in did: did.add(k); mark(k); return True
        while T()<stop:
            await pg.wait_for_timeout(170); s=await ev(INFO); now=time.time()
            if len(log)!=nlog: nlog=len(log); quiet=now
            if now-quiet>60: quiet=now; print('      quiet for a minute',json.dumps({k:v for k,v in s.items() if k!='sig'})[:600],flush=True); await snap('q')
            ft=s['ft']; d=now-A['w']; A['adj']+=max(min(d,max(0,ft-A['ft'])),min(d,A['th']+.18)) if s['fight'] and ft>=A['ft'] and A['x'] else min(d,2.5); A['x']=s['fight']; A['ft']=ft; A['w']=now; A['th']=0.0
            if s['boss']: once('first boss up')
            if s['worn']: once('first item worn')
            while (s['maps'] or 0)>won: won+=1; wt[won]=round(A['adj']); mark(f'map {won} won, level {s["lvl"]}'); print('      found',await ev("JSON.stringify([h.bag.map(i=>i.n+(i.gd?' (the first find)':'')),h.gd.gift||0,C?C.map.given||0:'no C',C?C.loot.length:0,Object.keys(h.gd.d).join(' ')])"),flush=True); await snap('won')
            if won>=most and 'uhaul' in s['sheet']: break
            if ' grw' in s['sheet'] and await ev("$('hnx')&&!$('hnx').hidden"): await pg.wait_for_timeout(500 if fast else 2500); await snap('opened'); await pg.click('#hnx'); await pg.wait_for_timeout(300); continue
            if s['busy'] or s['k']: calm0=now
            if await ev("!!document.querySelector('.hbx')"): await pg.wait_for_timeout(900); await ev("acts.hbbx?.()"); await pg.wait_for_timeout(700); continue
            if s['busy']: continue
            if s['uni']: await pg.wait_for_timeout(1500); await tap(W/2,H/2); await pg.wait_for_timeout(500); continue
            if s['fight'] and not s['k'] and now-calm0<.7: continue
            k=s['k']
            if k:
                idle=0; lid=k.split('<')[0]
                if k not in seen:
                    seen.add(k); mark(k.replace('<b>',': ',1).replace('<b>','').replace('</b>','')[:170]); await pg.wait_for_timeout(420); await snap(lid)
                    if not fast: rd=.7+len(k.split())/3.6; A['th']+=rd; await pg.wait_for_timeout(int(rd*1000))
                    if mode=='reload' and lid not in did:
                        did.add(lid); await pg.reload(wait_until='domcontentloaded'); await up(); await lite(); await pg.wait_for_timeout(500); await ev("document.querySelector('[data-a=fplay],[data-a=continue],#start .go')?.click()"); await pg.wait_for_timeout(1500); q=await ev(INFO); print('      reload at',lid,'->',q['k'],q['s'],q['fight'],flush=True); continue
                    if mode=='wrong' and lid not in did:
                        did.add(lid)
                        for x,y in [(W*.5,H*.35),(W*.1,H*.93),(W*.5,H*.962),(W*.94,H*.93),(W*.2,H*.16),(W*.85,H*.74)]:
                            q=await ev(INFO)
                            if q['fight'] or not q['sheet']: await tap(x,y); await pg.wait_for_timeout(350)
                        await pg.wait_for_timeout(500); continue
                q=await ev(INFO)
                if q['k']!=k or q['busy']: continue
                if q['ok'] and lid not in HOLD: await tap(*q['ok'])
                elif lid in HOLD or lid[:2] in ('s_','w_') or not q['r'] or lid=='worn' and 'Beat' in k: await pg.wait_for_timeout(700); continue
                elif lid in ('boon','gemp'): await tap(q['r'][0]-q['r'][2]*.33,q['r'][1]+(20 if lid=='gemp' else 0))
                elif lid=='case' and 'Choose' in k: z=await ev("(e=>[e.left+e.width/2,e.top+e.height/2])(document.querySelector('#hdr .dr .st').getBoundingClientRect())"); await tap(*z)
                else: await tap(q['r'][0],q['r'][1])
                ch=0
                for _ in range(14):
                    await pg.wait_for_timeout(180); z=await ev(INFO)
                    if z['sig']!=q['sig'] or z['busy']: ch=1; await pg.wait_for_timeout(260); break
                same=0 if ch else same+1
                if same>=2: dead+=1; print('      DEAD RING',k[:120],q['r'],await ev(f"C&&!$('fight').hidden?(()=>{{const r=$('cv').getBoundingClientRect();return JSON.stringify([F.pickAt({q['r'][0]}-r.left,{q['r'][1]}-r.top),C.me,C.W?.oy,C.turn,F.lit,document.elementFromPoint({q['r'][0]},{q['r'][1]})?.id,sel,armed,!!press,'spot',GUIDE.way()&&GUIDE.spot(GUIDE.way().y,GUIDE.way().c),'rows',[0,1,2,3,4,5,6,7].map(y=>Math.round(F.at(y,3).y)),F.off,F.by,F.oy,F.busy()])}})():0"),flush=True); await snap('dead'); same=0; await ev("document.querySelector('[data-a=gdok]').click()")
                continue
            if any(x.startswith('bye') for x in seen): await pg.wait_for_timeout(1500); break
            if s['fight']:
                if s['sheet']: await ev("acts.fogno?.();shut()"); continue
                if s['boons']: await pg.wait_for_timeout(300); await pg.click('#boons button >> nth=0'); continue
                if s['maps']>=3 and fast: await ev("DB.spd=3;if(F)F.speed=3;auto=true"); await pg.wait_for_timeout(300); continue
                a=await ev(TURN)
                if not a: continue
                if a[0]=='off': await ev("select(-1)"); continue
                await tap(a[1],a[2]); A['th']+=.9; await pg.wait_for_timeout(110 if fast else 600)
                if a[0]=='card':
                    z=await ev("sel>=0&&C.hand[sel]?(()=>{const r=U_CS.get(String(C.hand[sel].u)).el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.4]})():null")
                    if z: await pg.wait_for_timeout(120); await tap(*z)
                await pg.wait_for_timeout(200); continue
            if s['maps'] and s['maps']>=4 and s['sheet']: await pg.wait_for_timeout(700)
            idle+=1
            if idle>14 and idle%14==1 or mode=='skip' and idle==6:
                nm=await ev("document.querySelector('#gnext b')?.textContent"); print('      nothing pointed at; Next says',nm,'| sheet',s['sheet'],'| tab',s['tab'],flush=True); await snap('idle')
                if mode=='skip': await ev("town('gear')"); await pg.wait_for_timeout(700); await snap('g'); break
                await ev("(()=>{const Q=q=>document.querySelector(q);if(!$('ov').hidden){const g=Q('#sheet .foot .go:not([disabled])')||Q('#sheet [data-a=chopen]')||Q('#sheet [data-a=chpick]')||Q('#sheet [data-a=nmpick]')||Q('#sheet .pick button')||Q('#sheet [data-a=gdon],#sheet [data-a=done]');return g?g.click():shut()}const u=Q('#main [data-a=wearall]:not([disabled])');if(tab==='gear'&&u)return u.click();if(h.gd.s>3&&uUps()&&tab!=='gear')return town('gear');if(tab!=='atlas'||HB.S.at!=='slip')return HB.open('slip');HB.S.kb=1;const b=Q('#hhl .hd2');b&&b.click()})()")
            if idle>70: print('STUCK',s); await snap('stuck'); break
        await pg.wait_for_timeout(600); await snap('end'); print('state',await ev("({gd:{s:h.gd.s,off:h.gd.off,m:h.gd.m},lvl:h.lvl,maps:h.st.maps,deaths:h.st.deaths,next:document.querySelector('#gnext')?.textContent,charts:h.charts.map(c=>c.cid+':'+c.t+':'+c.r)})"))
        print('RESULT',cls,wh[0],mode,'maps won',won,'at',wt,'errors',len(errs),'dead rings',dead,'wall',round(T()),'shots',shot,flush=True); await b.close(); sv.kill()
asyncio.run(main())

"""play.py class [size[,flags]] [mode] : a first sitting from Begin, doing what the ring says at a reader's pace. mode: follow | wrong | reload | skip"""
import asyncio,sys,json,time,random,subprocess,atexit,signal
from playwright.async_api import async_playwright
cls=sys.argv[1]; wh=(sys.argv[2] if len(sys.argv)>2 else '390x780').split(','); mode=sys.argv[3] if len(sys.argv)>3 else 'follow'; stop=float(sys.argv[4]) if len(sys.argv)>4 else 1500; W,H=map(int,wh[0].split('x')); S='/home/claude/studio/front/guide_shots/'; tag=f'{mode}_{cls}_{wh[0]}'; port=8500+random.randrange(300); fast='fast' in wh
async def main():
    sv=subprocess.Popen(['python3','-m','http.server',str(port),'-d','/home/claude/gravetide'],stdout=-3,stderr=-3); atexit.register(sv.kill); signal.signal(signal.SIGTERM,lambda *a:sys.exit(1)); log=[]; errs=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); cx=await b.new_context(viewport={'width':W,'height':H},has_touch='mouse' not in wh,reduced_motion='reduce' if 'r' in wh else 'no-preference'); await cx.add_init_script("localStorage['gravetide.emu']='{}'"); pg=await cx.new_page(); pg.on('pageerror',lambda e:(errs.append(str(e)),print('ERR',(e.stack or str(e))[:500],flush=True))); ev=pg.evaluate
        for _ in range(40):
            try: await pg.goto(f'http://localhost:{port}/index.html',wait_until='domcontentloaded'); break
            except Exception: await asyncio.sleep(.2)
        up=lambda:pg.wait_for_function("$('load').hidden",timeout=90000); await up(); n=0; shot=0; calm0=0
        if 'full' not in wh: await ev("DB.gfx='low';Field.lock=globalThis.FXQ??1;save()")
        CLK="""(()=>{globalThis.__g=0;globalThis.__w=0;let l=performance.now();const f=t=>{const d=(t-l)/1000;l=t;if(typeof C!=='undefined'&&C&&!$('fight').hidden){__w+=d;__g+=Math.min(d,typeof F!=='undefined'&&F.dtm||.05)}requestAnimationFrame(f)};requestAnimationFrame(f)})()"""; await ev(CLK)
        LITE="(()=>{const d=Field.prototype.draw;window.__shot=0;Field.prototype.draw=function(a,b){if(window.__shot||!this.__n||this.__n++%12===0){this.__n=this.__n||1;return d.call(this,a,b)}}})()"
        if 'full' not in wh: await ev(LITE)
        async def snap(l):
            nonlocal shot; shot+=1; await ev('window.__shot=1'); await pg.wait_for_timeout(200); await pg.screenshot(path=f'{S}{tag}_{shot:02d}.jpg',type='jpeg',quality=72); await ev('window.__shot=0')
        tap=(lambda x,y:pg.mouse.click(x,y)) if 'mouse' in wh else (lambda x,y:pg.touchscreen.tap(x,y))
        await pg.click('[data-a=begin]'); t0=time.time(); A={'x':None,'ft':0,'adj':0.0,'w':time.time(),'th':0.0}; T=lambda:time.time()-t0; mark=lambda k:(log.append((round(T()),k)),print(f"{T():6.1f}s ~{A['adj']:5.0f}s {k}",flush=True))
        await pg.wait_for_timeout(300 if fast else 6000); await ev(f"document.querySelector('.go[data-v={cls}]').click()"); await pg.wait_for_timeout(300 if fast else 2500); await pg.click('#sheet .go'); mark('go out')
        if mode=='skip': await pg.wait_for_timeout(500); await pg.click('[data-a=gdvet]')
        INFO="""(()=>{const g=h&&h.gd,r=document.querySelector('.gd-gr').getBoundingClientRect(),on=!$('gd').hidden,z=e=>e&&e.offsetWidth>0;return {k:on?GUIDE.cur():null,r:on&&!document.querySelector('.gd-gr').hidden?[r.left+r.width/2,r.top+r.height/2,r.width,r.height]:null,soft:document.querySelector('.gd-gr').classList.contains('soft'),ft:F?F.t:0,fight:!!C&&!$('fight').hidden,busy:!$('load').hidden||!!document.querySelector('.lau,#gopen')||(!!C&&!$('fight').hidden&&(F.busy()||C.ev.length>0||C.over)),s:g&&g.s,lvl:h&&h.lvl,maps:h&&h.st.maps,plays:C?C.played:0,kills:h&&h.st.kills,turn:C?C.turn:0,boss:!!(C&&C.boss),worn:h?Object.values(h.gear).some(i=>i&&i.gd):0,sheet:$('ov').hidden?'':$('sheet').className,tab,uni:!!document.querySelector('#uni,#keptm'),boons:!$('boons').hidden,hints:document.querySelectorAll('.hnote,#coach').length}})()"""
        seen=set(); did={}; lastlog=0; quiet=time.time(); lastk=None; idle=0; done=0
        def once(k):
            if k not in did: did[k]=1; mark(k); return True
        while T()<stop:
            await pg.wait_for_timeout(180); s=await ev(INFO); now=time.time()
            if len(log)!=lastlog: lastlog=len(log); quiet=now
            if now-quiet>75: quiet=now; print('      quiet',json.dumps(s)[:600],await ev("[!!C&&C.over,!!C&&!!C.offerFog,!!C&&F.wait,!!C&&F.q.length,ended,document.querySelector('.lau')?1:0,$('load').hidden,C?C.ents.size:0,C?C.wi:0,auto]"),flush=True); await snap('q')
            ft=s['ft']; d=now-A['w']; A['adj']+=max(min(d,max(0,ft-A['ft'])),min(d,A['th']+.18)) if s['fight'] and ft>=A['ft'] and A['x'] else d; A['x']=s['fight']; A['ft']=ft; A['w']=now; A['th']=0.0
            if s['hints']: print('TWO HINTS')
            if s['kills'] and once('first kill'): pass
            if s['fight'] and once('in the fight'): pass
            if s['boss'] and once('first boss up'): pass
            if s['lvl'] and s['lvl']>1 and once('level 2'): pass
            if s['worn'] and once('first item worn'): pass
            for m in range(1,13):
                if s['maps'] and s['maps']>=m and once(f'map {m} won'): await snap('w')
            if s['busy'] or s['k']: calm0=time.time()
            if await ev("!!document.querySelector('.hbx')"): await pg.wait_for_timeout(900); await ev("acts.hbbx?.()"); await pg.wait_for_timeout(700); continue
            if s['busy']: continue
            if s['fight'] and not s['k'] and time.time()-calm0<.75: continue
            if s['uni']: await pg.wait_for_timeout(1500); await tap(W/2,H/2); await pg.wait_for_timeout(500); continue
            k=s['k']
            if k:
                idle=0; lid=k.split('<')[0]; new=k!=lastk
                if new and k not in seen:
                    seen.add(k); mark(k.replace('<b>',': ').replace('</b>','')[:150]); await pg.wait_for_timeout(420); await snap(lid)
                    if not fast: rd=.7+len(k.split())/3.6; A['th']+=rd; await pg.wait_for_timeout(int(rd*1000))
                    if mode=='reload' and lid not in did:
                        did[lid]=1; await pg.reload(wait_until='domcontentloaded'); await up(); await ev(LITE); await ev(CLK); await pg.wait_for_timeout(500); await ev("document.querySelector('[data-a=fplay],[data-a=continue],#start .go')?.click()"); await pg.wait_for_timeout(1500); q=await ev(INFO); print('      reload at',lid,'->',q['k'],q['s'],q['fight'],flush=True); lastk=None; continue
                    if mode=='wrong' and lid not in did:
                        did[lid]=1; 
                        for x,y in [(W*.5,H*.35),(W*.1,H*.93),(W*.5,H*.962),(W*.94,H*.93),(W*.2,H*.16),(W*.85,H*.74)]:
                            q=await ev(INFO)
                            if q['fight'] or not q['sheet']: await tap(x,y); await pg.wait_for_timeout(350)
                        lastk=None; await pg.wait_for_timeout(500); continue
                lastk=k; q=await ev(INFO)
                if q['k']!=k: continue
                if lid in ('braced','stag','feel','rope','two','paid','auto') or lid[:2] in('s_','w_'): 
                    if s['fight'] and lid!='paid' and lid not in ('braced','feel','stag'): pass
                    else: await pg.wait_for_timeout(900); continue
                elif lid in ('post','sea','bye','market','lure','ink') or lid.startswith('n_'):
                    await (tap(q['r'][0],q['r'][1]) if not fast and lid in ('post','sea') and random.random()<.5 else ev("document.querySelector('[data-a=gdok]').click()")); await pg.wait_for_timeout(700); continue
                elif lid=='sig' or lid=='boss' or lid=='wind': pass
                elif lid=='brace' and not 'End the turn' in k: pass
                elif lid=='boon' and q['r']: await tap(q['r'][0]-q['r'][2]*.33,q['r'][1]); await pg.wait_for_timeout(500); continue
                elif lid=='gemp': await tap(q['r'][0]-q['r'][2]*.33,q['r'][1]+20); await pg.wait_for_timeout(500); continue
                elif lid=='case' and 'Each of' in k: z=await ev("(e=>[e.left+e.width/2,e.top+e.height/2])(document.querySelector('#hdr .dr .st').getBoundingClientRect())"); await tap(*z); await pg.wait_for_timeout(700); continue
                elif lid=='tree' and 'after' in k: await tap(q['r'][0],q['r'][1]-q['r'][3]*.5+30); await pg.wait_for_timeout(900); continue
                elif lid=='aim' and q['r'] and 'crowd' in k:
                    a=await ev("(()=>{const f=$('fld').getBoundingClientRect(),p=F.at(...aimC);return [f.left+p.x,f.top+p.y-p.s*.25]})()"); await tap(*a); await pg.wait_for_timeout(500); continue
                else: await tap(q['r'][0],q['r'][1]); await pg.wait_for_timeout(450); continue
            if any(x.startswith('bye') for x in seen) and not k:
                for _ in range(40):
                    await pg.wait_for_timeout(300); a=await ev("[$('ov').hidden?'':$('sheet').className+': '+$('sheet').innerText.slice(0,160),!$('gd').hidden]")
                    if a[0]: mark('popup after the last lesson: '+a[0].replace(chr(10),' ')+' | lesson showing: '+str(a[1])); await snap('acct'); break
                break
            if s['maps'] and s['maps']>=4 and 'uhaul' in s['sheet'] and not k:
                await pg.wait_for_timeout(1200); await ev("(document.querySelector('#sheet .pick button')||document.querySelector('#sheet [data-a=gdon],#sheet [data-a=done]'))?.click()"); continue
            if s['fight'] and s['maps']>=3 and fast and not s['k']: await ev("DB.spd=3;if(F)F.speed=3;auto=true"); await pg.wait_for_timeout(300); continue
            if s['fight']: # an ordinary turn: best card, at a player's pace
                if s['sheet']: await ev("acts.fogno?.();shut()"); continue
                if s['boons']: await pg.wait_for_timeout(300); await pg.click('#boons button >> nth=0'); continue
                a=await ev("""(()=>{if(C.over||C.offer)return null;const L=C.hand.map((c,i)=>i).filter(i=>uFront[i]===i&&C.canPay(C.hand[i])&&C.K[C.hand[i].s].kind==='skill'&&!uFar(C.hand[i]));if(!L.length){if(C.canStep()&&!C.stepCost()){const d=IT.danger(C,C.me.y,C.me.c);let m=[d,null];for(const s of C.steps().values()){const k=IT.danger(C,s.y??s[0],s.c??s[1]);if(k<m[0]-1)m=[k,s];}if(m[1]){const p=F.at(m[1].y??m[1][0],m[1].c??m[1][1]),r=$('cv').getBoundingClientRect();return ['step',r.x+p.x,r.y+p.y-2]}}const r=$('endt').getBoundingClientRect();return ['end',r.left+r.width/2,r.top+r.height/2]}const i=L.sort((a,b)=>{const v=i=>{const I=C.K[C.hand[i].s],q=C.best(I);return (q?q.v:0)/Math.max(.5,C.costOf(C.hand[i]))+(I.minion&&C.minions.length<C.D.cap?1e5:0)};return v(b)-v(a)})[0],r=U_CS.get(String(C.hand[i].u)).el.getBoundingClientRect();return ['card',r.left+16,r.top+70,sel===i]})()""")
                if not a: continue
                await tap(a[1],a[2]); A['th']+=.9; await pg.wait_for_timeout(120 if fast else 650)
                if a[0]=='card' and not a[3]:
                    await pg.wait_for_timeout(120); await tap(*(await ev("(()=>{const e=sel>=0&&U_CS.get(String(C.hand[sel]?.u))?.el.getBoundingClientRect();return e?[e.left+e.width/2,e.top+60]:[5,300]})()")))
                await pg.wait_for_timeout(200); continue
            idle+=1
            if idle>17 and idle%18==0 or mode=='skip' and idle==6:
                nm=await ev("document.querySelector('#gnext b')?.textContent"); print('      nothing pointed at; Next says',nm,'| sheet',s['sheet'],'| tab',s['tab'],flush=True); await snap('idle')
                if mode=='skip': await ev("town('gear')"); await pg.wait_for_timeout(700); await snap('g'); break
                await ev("(()=>{const g=document.querySelector('#sheet .foot .go,#sheet [data-a=gdon]');if(!$('ov').hidden)return g?g.click():shut();const u=document.querySelector('#main [data-a=wearall]:not([disabled])');if(tab==='gear'&&u)return u.click();if(h.gd.s>3&&uUps()&&tab!=='gear')return town('gear');if(tab!=='atlas'||HB.S.at!=='slip')return HB.open('slip');HB.S.kb=1;const b=document.querySelector('#hhl .hd2');b&&b.click()})()")
            if idle>80: print('STUCK',s); await snap('stuck'); break
        await pg.wait_for_timeout(800); await snap('end'); print('state',await ev("({gd:{s:h.gd.s,off:h.gd.off,d:Object.keys(h.gd.d).length,m:h.gd.m},lvl:h.lvl,maps:h.st.maps,deaths:h.st.deaths,letters:h.letters,next:document.querySelector('#gnext')?.textContent,charts:h.charts.map(c=>c.cid+':'+c.r)})")); print('clock wall,game',await ev('[__w,__g]')); print('errors',len(errs),'shots',shot)
        await b.close(); sv.kill()
asyncio.run(main())

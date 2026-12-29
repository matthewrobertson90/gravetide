"""python3 tests/session.py [classes] [maps]   The first session in a real browser: a new character of each class plays its first maps through the fight screen's own taps, and goes on through every page that follows. Fails on any script error, a fight that stands still or a figure on End turn that was not what was lost."""
import sys,subprocess,time,json
from playwright.sync_api import sync_playwright
C=(sys.argv[1] if len(sys.argv)>1 else 'reaver,pyre,storm,stalker,binder').split(','); N=int(sys.argv[2]) if len(sys.argv)>2 else 3; P=int(__import__('os').environ.get('GP',8151)); bad=0
sv=subprocess.Popen(['python3','-m','http.server',str(P)],stdout=-3,stderr=-3); time.sleep(.6)
NM={'reaver':'Tallyman','pyre':'Wrecklight','storm':'Steeplejack','stalker':'Smuggler','binder':'Wakekeeper'}
TURN='''()=>{ if(uPrize.up()){ uPrize.rush(); document.querySelector('#prize .go,#keptm.s5 .go')?.click(); return 'take'; } if(!C||$('fight').hidden||FIGHT.A.busy||FIGHT.A.ended||performance.now()-(FIGHT.A.free||0)<290) return 'wait'; const S=C.S; if(S.over) return 'over'; if(S.quiet){ FIGHT.press('on'); return 'walk'; }
 const w=N=>{ if(N.over==='lost') return -1e5; let v=N.me.hp*2+N.me.g*.3; for(const e of N.foes) if(e.hp>0&&!e.slp) v-=e.hp+8; return v+(N.over==='won'||N.quiet?80:0); };
 let best=null,bv=w(FT.ahead(S).N); S.hand.forEach((k,i)=>{ const seen={}; for(const a of FT.aims(S,i)){ const id=a.dir?''+a.dir:a.id||a.y+'.'+a.c; if(seen[id]) continue; seen[id]=1; const N=FT.copy(S); if(!FT.play(N,i,a)) continue; const M=N.over||N.quiet?N:FT.ahead(N).N, v=w(M); if(v>bv+.01){bv=v;best={u:k.u,a};} } });
 for(const p of Object.values(FT.steps(S))) if(p.cost<2){ const N=FT.copy(S); FT.step(N,p.y,p.c); const v=w(N.over||N.quiet?N:FT.ahead(N).N)-.5; if(v>bv+.01){bv=v;best={p};} }
 if(!best&&S.turn>25){ /* somebody keeps behind cover: walk to him */ const e=FT.awake(S)[0], d=p=>Math.abs(p.y-e.y)+Math.abs(p.c-e.c), p=e&&Object.values(FT.steps(S)).sort((a,b)=>d(a)-d(b))[0]; if(p&&d(p)<d(S.me)) best={p}; }
 if(!best){ window.__due=S.me.hp-Math.max(0,FT.ahead(S).N.me.hp); window.__hp=S.me.hp; const f=FT.ahead(S); FIGHT.press('end'); if(FIGHT.A.sure&&!FIGHT.A.busy){FIGHT.A.sure.t=0;FIGHT.press('end');} const l=window.__hp-Math.max(0,C.S.me.hp); if(l!==f.me&&!C.S.quiet) return 'BAD figure '+f.me+' lost '+l; return 'end'; }
 if(best.p){ const u=FT.at(S,best.p.y,best.p.c); FIGHT.A.sel=null; FIGHT.tap(best.p.y,best.p.c); if(u&&u!==S.me) FIGHT.press('swap'); else FIGHT.tap(best.p.y,best.p.c); return 'step'; } FIGHT.tapCard(best.u); if(best.a.self) FIGHT.press('play'); else { FIGHT.tap(best.a.y,best.a.c); FIGHT.tap(best.a.y,best.a.c); } return 'card'; }'''
CLICK='''()=>{ const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>20&&r.height>16&&s.visibility!=='hidden'&&s.display!=='none'&&r.top<innerHeight&&r.bottom>0&&document.elementFromPoint(r.left+r.width/2,Math.min(innerHeight-2,r.top+r.height/2))&&e.contains(document.elementFromPoint(r.left+r.width/2,Math.min(innerHeight-2,r.top+r.height/2)));}; const B=[...document.querySelectorAll('button')].filter(e=>!e.disabled&&vis(e)), T=e=>(e.innerText||e.getAttribute('aria-label')||'').replace(/\\s+/g,' ').trim(); const cp=document.querySelector('.cpk .cp2')||document.querySelector('.foot [data-a=cput][data-k]'); if(cp&&vis(cp)){ cp.click(); return 'choose '+(cp.querySelector('.kdn')?.textContent||T(cp)); } const want=[/^Skip/,/^Choose a card$/,/^Set out$/,/^Go out/,/^Take/,/^Choose this/,/^(Go on|Continue|Take it|Next|Done|Got it|Good|To the harbour|Back to the harbour|Home|Later|Close)/,/^Wear/,/^Set out/,/^Harbour/]; for(const w of want){ const b=B.filter(e=>w.test(T(e))).pop(); if(b){ b.click(); return T(b).slice(0,40);} } return 'NONE: '+B.map(T).join(' | ').slice(0,300); }'''
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for c in C:
        cx=b.new_context(viewport={'width':690,'height':735},has_touch=True); pg=cx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append((e.stack or str(e))[:400])); pg.goto(f'http://localhost:{P}/index.html'); pg.wait_for_function("document.getElementById('load').hidden",timeout=90000); pg.wait_for_timeout(600)
        pg.get_by_text('Play',exact=True).first.click(); pg.wait_for_timeout(700); pg.evaluate("n=>[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Choose '+n).click()",NM[c]); pg.wait_for_timeout(700); pg.evaluate("[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Begin').click()"); pg.wait_for_timeout(1200)
        t0=time.time(); log=[]; tr=[]; last=None; still=0; maps=0; acts=0; won=[]
        while time.time()-t0<max(float(__import__('os').environ.get('SECS',300)),150*N) and maps<N and still<60:
            if pg.evaluate("!$('fight').hidden"):
                pg.evaluate("F&&(F.speed=6)"); r=pg.evaluate(TURN); acts+=1; tr.append(r)
                if r.startswith('BAD'): bad+=1; log.append(r)
                still=still+1 if r in('wait','over','take') else 0; pg.wait_for_timeout(90 if r!='wait' else 160)
                if r in('wait','over'): pg.evaluate("F&&F.hurry&&F.hurry()")
                last='fight'
            else:
                if last=='fight': maps+=1; won.append(pg.evaluate("h.st.maps+'/'+(h.st.deaths||0)+' lvl '+h.lvl")); last='town'; pg.wait_for_timeout(1500); pg.screenshot(path=f'/tmp/session_{c}_{maps}.png')
                if maps>=N: break
                r=pg.evaluate(CLICK); log.append(r); still+=1; pg.wait_for_timeout(900)
        ok=maps>=N and not errs; bad+=0 if ok else 1; (print(pg.evaluate("JSON.stringify([C&&C.S.turn,C&&C.S.breath,C&&C.S.hand.map(k=>k.id),FIGHT.A.busy,FIGHT.A.sel,C&&C.S.foes.filter(e=>e.hp>0).map(e=>[e.k,e.y,e.c,e.hp]),C&&[C.S.me.y,C.S.me.c]])")) or pg.screenshot(path=f'/tmp/session_{c}_stuck.png')) if not ok else None; print('ok  ' if ok else 'BAD ',c,'maps',maps,'acts',acts,won,f'{time.time()-t0:.0f}s',' > '.join(log[-6:]+tr[-20:]) if not ok else ' > '.join(log)[:400],errs[:3]); cx.close()
sv.terminate(); print('sessions:',bad,'bad'); sys.exit(1 if bad else 0)
